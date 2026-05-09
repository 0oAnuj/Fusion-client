import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import {
  Container,
  Paper,
  Title,
  TextInput,
  NumberInput,
  Textarea,
  Select,
  Button,
  Notification,
  Stack,
  Table,
  Text,
  Badge,
} from "@mantine/core";
import { createStockRequest, fetchStockRequests } from "../api";

const departments = [
  { value: "CSE", label: "CSE" },
  { value: "ECE", label: "ECE" },
  { value: "ME", label: "ME" },
  { value: "SM", label: "SM" },
  { value: "BDES", label: "Design" },
  { value: "LA", label: "Liberal Arts" },
  { value: "NS", label: "Natural Science" },
];

export default function RequestStockItem() {
  const selectedRole = useSelector((state) => state.user.role);
  const username = useSelector((state) => state.user.username);
  const [itemName, setItemName] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [department, setDepartment] = useState("CSE");
  const [description, setDescription] = useState("");
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [myRequests, setMyRequests] = useState([]);
  const [loadingRequests, setLoadingRequests] = useState(false);

  const fetchMyRequests = async () => {
    try {
      setLoadingRequests(true);
      const data = await fetchStockRequests({ department, selectedRole });
      const rows = Array.isArray(data) ? data : data?.results || [];

      const requestedBy = (username || "").toLowerCase();
      const mine = requestedBy
        ? rows.filter((item) => (item.requested_by || "").toLowerCase() === requestedBy)
        : rows;
      setMyRequests(mine);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingRequests(false);
    }
  };

  useEffect(() => {
    fetchMyRequests();
  }, [department]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!itemName || !quantity || !department) {
      setError("Please fill in all required fields.");
      return;
    }

    setSubmitting(true);

    try {
      await createStockRequest({
        itemName: itemName.trim(),
        quantity,
        department,
        description: description.trim(),
        selectedRole,
      });

      setSuccess(`Request created for ${quantity} x ${itemName} (${department}).`);
      setItemName("");
      setQuantity(1);
      setDescription("");
      fetchMyRequests();
    } catch (err) {
      setError(err.message || "Unable to submit stock request.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container size="sm" py="xl">
      <Paper withBorder shadow="sm" p="xl" radius="md">
        <Title order={2} mb="md">
          Request Stock Item
        </Title>

        {success && (
          <Notification color="green" mb="md">
            {success}
          </Notification>
        )}

        {error && (
          <Notification color="red" mb="md">
            {error}
          </Notification>
        )}

        <form onSubmit={handleSubmit}>
          <Stack spacing="md">
            <TextInput
              label="Item Name"
              placeholder="Enter item name"
              value={itemName}
              onChange={(event) => setItemName(event.currentTarget.value)}
              required
            />
            <NumberInput
              label="Quantity"
              min={1}
              value={quantity}
              onChange={(value) => setQuantity(value || 1)}
              required
            />
            <Select
              label="Department"
              data={departments}
              value={department}
              onChange={(value) => setDepartment(value || "CSE")}
              required
            />
            <Textarea
              label="Description"
              placeholder="Describe the request or purpose"
              value={description}
              onChange={(event) => setDescription(event.currentTarget.value)}
              autosize
              minRows={3}
            />
            <Button type="submit" fullWidth loading={submitting}>
              Submit Request
            </Button>
          </Stack>
        </form>

        <Title order={4} mt="xl" mb="sm">
          My Stock Requests
        </Title>
        {loadingRequests ? (
          <Text size="sm" c="dimmed">Loading your requests...</Text>
        ) : myRequests.length === 0 ? (
          <Text size="sm" c="dimmed">No requests found for this department.</Text>
        ) : (
          <Table striped highlightOnHover withTableBorder>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Item</Table.Th>
                <Table.Th>Quantity</Table.Th>
                <Table.Th>Department</Table.Th>
                <Table.Th>Status</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {myRequests.map((request) => (
                <Table.Tr key={request.id}>
                  <Table.Td>{request.item_name}</Table.Td>
                  <Table.Td>{request.quantity}</Table.Td>
                  <Table.Td>{request.department}</Table.Td>
                  <Table.Td>
                    <Badge
                      color={
                        request.status === "Approved"
                          ? "green"
                          : request.status === "Allocated"
                            ? "blue"
                          : request.status === "Rejected"
                            ? "red"
                            : "yellow"
                      }
                    >
                      {request.status}
                    </Badge>
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        )}
      </Paper>
    </Container>
  );
}
