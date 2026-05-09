/* eslint-disable no-use-before-define */
import React, { useEffect, useState } from "react";
import axios from "axios";
import PropTypes from "prop-types";
import {
  Alert,
  Badge,
  Button,
  Container,
  Group,
  Loader,
  Notification,
  Paper,
  Stack,
  Table,
  Textarea,
  Text,
  Title,
} from "@mantine/core";
import { host } from "../../../routes/globalRoutes";
import { useSelector } from "react-redux";

function normalizeDepartment(value) {
  const normalized = (value || "").trim().toUpperCase().replace(/_/g, " ");
  if (normalized === "DESIGN") return "DS";
  if (normalized === "NATURAL SCIENCE") return "NS";
  return normalized;
}

export default function ViewFeedback({ branch }) {
  const selectedRole = useSelector((state) => state.user.role);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [summary, setSummary] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [successMessage, setSuccessMessage] = useState("");
  const [resolutionRemarks, setResolutionRemarks] = useState({});
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const authToken = localStorage.getItem("authToken");

  useEffect(() => {
    const fetchFeedback = async () => {
      try {
        const response = await axios.get(
          `${host}/dep/api/department-feedback-list/`,
          {
            params: {
              department: normalizeDepartment(branch),
              selectedRole,
            },
            headers: {
              Authorization: `Token ${authToken}`,
            },
          },
        );

        if (!Array.isArray(response.data)) {
          throw new Error(response.data?.error || "Unexpected feedback response format.");
        }

        const filteredFeedback = response.data.filter(
          (item) => normalizeDepartment(item.department) === normalizeDepartment(branch),
        );
        setErrorMessage("");
        setData(filteredFeedback);
        generateSummary(filteredFeedback);

        const initialRemarks = {};
        filteredFeedback.forEach((feedback) => {
          initialRemarks[feedback.id] = feedback.resolution_remark || "";
        });
        setResolutionRemarks(initialRemarks);
      } catch (error) {
        const errorResponse = error.response?.data || error.message;
        if (typeof errorResponse === "string") {
          setErrorMessage(errorResponse);
        } else {
          setErrorMessage(
            errorResponse?.error || errorResponse?.detail || "Error fetching feedback.",
          );
        }
        console.error("Error fetching feedback:", errorResponse);
      } finally {
        setLoading(false);
      }
    };

    fetchFeedback();
  }, [branch, authToken, refreshKey, selectedRole]);

  const generateSummary = (feedbackData) => {
    const positive = feedbackData.filter(
      (item) => item.rating === "Excellent",
    ).length;
    const good = feedbackData.filter((item) => item.rating === "Good").length;
    const poor = feedbackData.filter((item) => item.rating === "Poor").length;

    let summaryText = "Feedback Summary: ";

    if (positive > good && positive > poor) {
      summaryText += "Most users are happy with this department.";
    } else if (poor > good && poor > positive) {
      summaryText +=
        "Some users have expressed concerns about this department.";
    } else {
      summaryText += "There is a mix of opinions about this department.";
    }

    setSummary(summaryText);
  };

  const handleResolutionRemarkChange = (feedbackId, value) => {
    setResolutionRemarks((current) => ({
      ...current,
      [feedbackId]: value,
    }));
  };

  const applyLifecycleAction = async (feedbackId, action) => {
    try {
      setActionLoadingId(feedbackId);
      setErrorMessage("");
      setSuccessMessage("");

      const resolutionRemark = (resolutionRemarks[feedbackId] || "").trim();

      const response = await axios.post(
        `${host}/dep/api/department-feedback/${feedbackId}/lifecycle/`,
        {
          action,
          selectedRole,
          resolutionRemark,
        },
        {
          headers: {
            Authorization: `Token ${authToken}`,
            "Content-Type": "application/json",
          },
        },
      );

      const updated = response.data;
      setData((current) =>
        current.map((item) =>
          item.id === feedbackId
            ? {
                ...item,
                status: updated.status,
                resolution_remark: updated.resolution_remark,
                resolved_by: updated.resolved_by,
                resolved_at: updated.resolved_at,
                closed_at: updated.closed_at,
                escalated_to_hod: updated.escalated_to_hod,
              }
            : item,
        ),
      );

      setSuccessMessage(`Feedback #${feedbackId} updated to ${updated.status}.`);
      setRefreshKey((current) => current + 1);
    } catch (error) {
      const errorResponse = error.response?.data || error.message;
      setErrorMessage(
        errorResponse?.error || errorResponse?.detail || "Failed to update feedback lifecycle.",
      );
    } finally {
      setActionLoadingId(null);
    }
  };

  if (loading) {
    return (
      <Container size="md" py="xl" style={{ textAlign: "center" }}>
        <Loader size="lg" />
      </Container>
    );
  }

  const rows = data.map((feedback) => (
    <Table.Tr key={feedback.id}>
      <Table.Td>#{feedback.id}</Table.Td>
      <Table.Td>{feedback.rating}</Table.Td>
      <Table.Td>
        <Text size="sm" style={{ whiteSpace: "normal" }}>
          {feedback.remark || "-"}
        </Text>
      </Table.Td>
      <Table.Td>
        <Group justify="center">
          <Badge
            variant="light"
            color={
              feedback.status === "Resolved"
                ? "green"
                : feedback.status === "Unresolvable"
                  ? "red"
                  : feedback.status === "Under Process"
                    ? "orange"
                    : "blue"
            }
          >
            {feedback.status || "Open"}
          </Badge>
        </Group>
      </Table.Td>
      <Table.Td>
        <Textarea
          placeholder="Add resolution remark"
          value={resolutionRemarks[feedback.id] || ""}
          onChange={(event) =>
            handleResolutionRemarkChange(feedback.id, event.currentTarget.value)
          }
          minRows={2}
          autosize
        />
      </Table.Td>
      <Table.Td>
        <Stack gap={6}>
          <Button
            size="sm"
            color="green"
            variant="light"
            loading={actionLoadingId === feedback.id}
            onClick={() => applyLifecycleAction(feedback.id, "resolve")}
            fullWidth
          >
            Resolve
          </Button>
          <Button
            size="sm"
            color="red"
            variant="light"
            loading={actionLoadingId === feedback.id}
            onClick={() => applyLifecycleAction(feedback.id, "unresolvable")}
            fullWidth
          >
            Unresolvable
          </Button>
          <Button
            size="sm"
            color="orange"
            variant="light"
            loading={actionLoadingId === feedback.id}
            onClick={() => applyLifecycleAction(feedback.id, "underprocess")}
            fullWidth
          >
            Under Process
          </Button>
        </Stack>
      </Table.Td>
    </Table.Tr>
  ));

  return (
    <Container size="xl" py="xl">
      <Paper withBorder shadow="sm" p="xl" radius="md">
        <Title order={2} mb="xs">Review and Resolve Feedback</Title>
        <Text c="dimmed" mb="lg">Department: {branch}</Text>

        {summary && (
          <Alert color="blue" mb="md">{summary}</Alert>
        )}

        {errorMessage && (
          <Notification color="red" mb="md">{errorMessage}</Notification>
        )}

        {successMessage && (
          <Notification color="green" mb="md">{successMessage}</Notification>
        )}

        {data.length === 0 ? (
          <Text c="dimmed">No feedback available for this department.</Text>
        ) : (
          <Table.ScrollContainer minWidth={1120}>
            <Table withTableBorder striped highlightOnHover verticalSpacing="sm">
              <Table.Thead>
                <Table.Tr>
                  <Table.Th style={{ width: 80 }}>ID</Table.Th>
                  <Table.Th style={{ width: 120 }}>Rating</Table.Th>
                  <Table.Th>Feedback</Table.Th>
                  <Table.Th style={{ width: 130, textAlign: "center" }}>Status</Table.Th>
                  <Table.Th style={{ width: 300 }}>Resolution Remark</Table.Th>
                  <Table.Th style={{ width: 220 }}>Actions</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>{rows}</Table.Tbody>
            </Table>
          </Table.ScrollContainer>
        )}

        {errorMessage && (
          <Group justify="center" mt="md">
            <Button
              variant="outline"
              onClick={() => {
                setLoading(true);
                setRefreshKey((current) => current + 1);
              }}
            >
              Retry
            </Button>
          </Group>
        )}
      </Paper>
    </Container>
  );
}

ViewFeedback.propTypes = {
  branch: PropTypes.string.isRequired,
};
