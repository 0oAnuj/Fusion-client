import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import {
  Container,
  Paper,
  Title,
  Table,
  Button,
  Badge,
  Stack,
  Text,
  Notification,
  Group,
} from "@mantine/core";
import {
  approveStockRequest,
  fetchStockRequests,
  rejectStockRequest,
} from "../api";

export default function ApproveRejectStockRequest() {
  const selectedRole = useSelector((state) => state.user.role);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionId, setActionId] = useState(null);

  const fetchRequests = async () => {
    try {
      setError("");
      setLoading(true);
      const data = await fetchStockRequests();
      setRequests(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Unable to load stock requests.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const updateStatus = async (id, action) => {
    try {
      setActionId(id);
      setError("");
      if (action === "approve") {
        await approveStockRequest(id, selectedRole);
      } else {
        await rejectStockRequest(id, selectedRole);
      }

      setRequests((current) =>
        current.map((request) =>
          request.id === id
            ? { ...request, status: action === "approve" ? "Approved" : "Rejected" }
            : request,
        ),
      );
    } catch (err) {
      setError(err.message || "Unable to update request status.");
    } finally {
      setActionId(null);
    }
  };

  const rows = requests.map((request) => (
    <Table.Tr key={request.id}>
      <Table.Td>{request.item_name || request.item || "-"}</Table.Td>
      <Table.Td style={{ textAlign: "center", fontVariantNumeric: "tabular-nums" }}>
        {request.quantity}
      </Table.Td>
      <Table.Td>{request.department || "-"}</Table.Td>
      <Table.Td>{request.requested_by || "-"}</Table.Td>
      <Table.Td>
        <Group justify="center">
          <Badge
            color={
              request.status === "Approved"
                ? "green"
                : request.status === "Rejected"
                  ? "red"
                  : request.status === "Allocated"
                    ? "blue"
                    : "yellow"
            }
            variant="light"
          >
            {String(request.status || "Pending").toUpperCase()}
          </Badge>
        </Group>
      </Table.Td>
      <Table.Td>
        <Stack gap={6} align="stretch" style={{ minWidth: 150 }}>
          <Button
            size="xs"
            color="green"
            onClick={() => updateStatus(request.id, "approve")}
            disabled={request.status !== "Pending"}
            loading={actionId === request.id}
            fullWidth
          >
            Approve
          </Button>
          <Button
            size="xs"
            color="red"
            onClick={() => updateStatus(request.id, "reject")}
            disabled={request.status !== "Pending"}
            loading={actionId === request.id}
            fullWidth
          >
            Reject
          </Button>
        </Stack>
      </Table.Td>
    </Table.Tr>
  ));

  return (
    <Container size="xl" py="xl">
      <Paper withBorder shadow="sm" p="xl" radius="md">
        <Title order={2} mb="md">
          Approve or Reject Stock Requests
        </Title>

        <Text size="sm" color="dimmed" mb="md">
          Review incoming stock requests and update their status.
        </Text>

        {error && (
          <Notification color="red" mb="md">
            {error}
          </Notification>
        )}

        {loading ? (
          <Text size="sm" color="dimmed">Loading stock requests...</Text>
        ) : (
          <Table.ScrollContainer minWidth={900}>
            <Table
              striped
              highlightOnHover
              withTableBorder
              verticalSpacing="sm"
              style={{ tableLayout: "fixed" }}
            >
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Item</Table.Th>
                  <Table.Th style={{ width: 120, textAlign: "center" }}>Quantity</Table.Th>
                  <Table.Th>Department</Table.Th>
                  <Table.Th>Requested By</Table.Th>
                  <Table.Th style={{ textAlign: "center" }}>Status</Table.Th>
                  <Table.Th style={{ width: 180, textAlign: "center" }}>Actions</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>{rows}</Table.Tbody>
            </Table>
          </Table.ScrollContainer>
        )}
      </Paper>
    </Container>
  );
}
