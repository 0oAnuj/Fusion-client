import React, { useState } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import {
  Badge,
  Textarea,
  Select,
  Button,
  Notification,
  Title,
  Paper,
  Stack,
  Container,
  Table,
  Text,
} from "@mantine/core";
import { host } from "../../../routes/globalRoutes";

export default function Feedbackform() {
  const selectedRole = useSelector((state) => state.user.role);
  const [feedback, setFeedback] = useState("");
  const [rating, setRating] = useState("Good");
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [myFeedback, setMyFeedback] = useState([]);

  const fetchMyFeedback = async (departmentFilter = "") => {
    const token = localStorage.getItem("authToken");
    if (!token) return;

    try {
      setHistoryLoading(true);
      const response = await axios.get(`${host}/dep/api/department-feedback/my/`, {
        params: {
          ...(departmentFilter ? { department: departmentFilter } : {}),
        },
        headers: {
          Authorization: `Token ${token}`,
        },
      });
      setMyFeedback(Array.isArray(response.data) ? response.data : []);
    } catch {
      setMyFeedback([]);
    } finally {
      setHistoryLoading(false);
    }
  };

  React.useEffect(() => {
    fetchMyFeedback(selectedDepartment);
  }, [selectedDepartment]);

  const handleFeedbackChange = (e) => setFeedback(e.target.value);
  const handleRatingChange = (value) => setRating(value);
  const handleDepartmentChange = (value) => setSelectedDepartment(value);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    const token = localStorage.getItem("authToken");
    const url = `${host}/dep/api/department-feedback/`;

    const feedbackData = {
      department: selectedDepartment,
      rating,
      remark: feedback,
      selectedRole,
    };

    try {
      const response = await axios.post(url, feedbackData, {
        headers: {
          Authorization: `Token ${token}`,
          "Content-Type": "application/json",
        },
      });

      console.log("Feedback submitted:", response.data);
      setSuccessMessage("Feedback submitted successfully.");
      setFeedback("");
      setRating("Good");
      fetchMyFeedback(selectedDepartment);
      setSelectedDepartment("");
    } catch (error) {
      const errorResponse = error.response?.data || error.message;
      setErrorMessage(
        errorResponse?.error || errorResponse?.detail || "Error submitting feedback. Please try again.",
      );
      console.error("Error submitting feedback:", errorResponse);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container size="sm" py="xl">
      <Paper shadow="md" radius="md" p="xl" withBorder>
        <Title order={2} mb="md">
          Department Feedback
        </Title>

        {errorMessage && (
          <Notification color="red" title="Error" mb="md">
            {errorMessage}
          </Notification>
        )}

        {successMessage && (
          <Notification color="green" title="Success" mb="md">
            {successMessage}
          </Notification>
        )}

        <form onSubmit={handleSubmit}>
          <Stack spacing="md">
            <Textarea
              value={feedback}
              onChange={handleFeedbackChange}
              placeholder="Enter your feedback here..."
              label="Remark"
              required
              autosize
              minRows={3}
            />

            <Select
              label="Rating"
              value={rating}
              onChange={handleRatingChange}
              data={["Poor", "Good", "Excellent"]}
              required
            />

            <Select
              label="Select Department"
              value={selectedDepartment}
              onChange={handleDepartmentChange}
              data={[
                { value: "CSE", label: "CSE" },
                { value: "ECE", label: "ECE" },
                { value: "ME", label: "ME" },
                { value: "SM", label: "SM" },
                { value: "DS", label: "Design" },
                { value: "LA", label: "Liberal Arts" },
                { value: "NS", label: "Natural Science" },
              ]}
              required
            />

            <Button type="submit" fullWidth loading={loading} size="md">
              {loading ? "Submitting..." : "Submit Feedback"}
            </Button>
          </Stack>
        </form>

        <Title order={4} mt="xl" mb="sm">
          My Submitted Feedback
        </Title>

        {historyLoading ? (
          <Text c="dimmed" size="sm">Loading your feedback status...</Text>
        ) : myFeedback.length === 0 ? (
          <Text c="dimmed" size="sm">No submitted feedback found yet.</Text>
        ) : (
          <Table.ScrollContainer minWidth={860}>
            <Table withTableBorder striped highlightOnHover verticalSpacing="sm">
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>ID</Table.Th>
                  <Table.Th>Department</Table.Th>
                  <Table.Th>Remark</Table.Th>
                  <Table.Th>Rating</Table.Th>
                  <Table.Th>Status</Table.Th>
                  <Table.Th>Resolution Remark</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {myFeedback.map((item) => (
                  <Table.Tr key={item.id}>
                    <Table.Td>#{item.id}</Table.Td>
                    <Table.Td>{item.department || "-"}</Table.Td>
                    <Table.Td>{item.remark || "-"}</Table.Td>
                    <Table.Td>{item.rating || "-"}</Table.Td>
                    <Table.Td>
                      <Badge
                        variant="light"
                        color={
                          item.status === "Resolved"
                            ? "green"
                            : item.status === "Unresolvable"
                              ? "red"
                              : item.status === "Under Process"
                                ? "orange"
                                : "blue"
                        }
                      >
                        {item.status || "Open"}
                      </Badge>
                    </Table.Td>
                    <Table.Td>{item.resolution_remark || "-"}</Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Table.ScrollContainer>
        )}
      </Paper>
    </Container>
  );
}
