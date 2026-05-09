import React, { useEffect, useState } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import {
  Alert,
  Badge,
  Button,
  Container,
  Group,
  Paper,
  Table,
  Text,
  Title,
} from "@mantine/core";
import { host } from "../../../routes/globalRoutes";

function normalizedDepartment(branch) {
  if ((branch || "").toUpperCase() === "DS") return "Design";
  if ((branch || "").toUpperCase() === "NS") return "Natural Science";
  return branch || "";
}

export default function ApproveOfficialDepartmentChanges({ branch }) {
  const selectedRole = useSelector((state) => state.user.role);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchPendingRequests = async () => {
    const token = localStorage.getItem("authToken");
    try {
      setLoading(true);
      const response = await axios.get(
        `${host}/dep/api/official-change-requests/`,
        {
          headers: {
            ...(token ? { Authorization: `Token ${token}` } : {}),
          },
          params: {
            selectedRole,
            status: "Pending",
            department: normalizedDepartment(branch),
          },
        },
      );
      setRequests(Array.isArray(response.data) ? response.data : []);
    } catch (fetchError) {
      const errorResponse = fetchError.response?.data || fetchError.message;
      setError(errorResponse?.error || "Failed to fetch official change requests.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingRequests();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [branch]);

  const takeDecision = async (requestId, action) => {
    const token = localStorage.getItem("authToken");
    setError("");
    setMessage("");

    try {
      await axios.post(
        `${host}/dep/api/official-change-requests/${requestId}/decision/`,
        {
          action,
          selectedRole,
        },
        {
          headers: {
            ...(token ? { Authorization: `Token ${token}` } : {}),
            "Content-Type": "application/json",
          },
        },
      );

      setRequests((current) => current.filter((item) => item.id !== requestId));
      setMessage(`Request #${requestId} ${action === "approve" ? "approved" : "rejected"} successfully.`);
    } catch (decisionError) {
      const errorResponse = decisionError.response?.data || decisionError.message;
      setError(errorResponse?.error || "Failed to process approval decision.");
    }
  };

  return (
    <Container size="xl" py="xl">
      <Paper withBorder shadow="sm" p="xl" radius="md">
        <Title order={2} mb="md">
          Approve Official Department Changes
        </Title>

        <Text color="dimmed" mb="lg">
          Review official change requests and mark them approved or rejected.
        </Text>

        {loading && (
          <Alert color="blue" mb="md">Loading pending requests...</Alert>
        )}

        {message && (
          <Alert color="green" mb="md">{message}</Alert>
        )}

        {error && (
          <Alert color="red" mb="md">{error}</Alert>
        )}

        <Table.ScrollContainer minWidth={1020}>
          <Table striped highlightOnHover withTableBorder verticalSpacing="sm">
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Request ID</Table.Th>
                <Table.Th>Department</Table.Th>
                <Table.Th>Requested By</Table.Th>
                <Table.Th>Changes</Table.Th>
                <Table.Th style={{ textAlign: "center" }}>Status</Table.Th>
                <Table.Th style={{ width: 210, textAlign: "center" }}>Actions</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {requests.map((request) => (
                <Table.Tr key={request.id}>
                  <Table.Td>#{request.id}</Table.Td>
                  <Table.Td>{request.department || "N/A"}</Table.Td>
                  <Table.Td>{request.requested_by || "N/A"}</Table.Td>
                  <Table.Td>
                    <Text size="sm">Phone: {request.proposed_changes?.phone_number || "-"}</Text>
                    <Text size="sm">Dept Email: {request.proposed_changes?.email || "-"}</Text>
                    <Text size="sm">Profile Name: {request.proposed_changes?.profile_name || "-"}</Text>
                    <Text size="sm">Profile Email: {request.proposed_changes?.profile_email || "-"}</Text>
                  </Table.Td>
                  <Table.Td>
                    <Group justify="center">
                      <Badge color={request.status === "Approved" ? "green" : request.status === "Rejected" ? "red" : "yellow"} variant="light">
                        {request.status}
                      </Badge>
                    </Group>
                  </Table.Td>
                  <Table.Td>
                    <Group gap="xs" wrap="nowrap">
                      <Button
                        size="xs"
                        color="green"
                        disabled={request.status !== "Pending"}
                        onClick={() => takeDecision(request.id, "approve")}
                        fullWidth
                      >
                        Approve
                      </Button>
                      <Button
                        size="xs"
                        color="red"
                        disabled={request.status !== "Pending"}
                        onClick={() => takeDecision(request.id, "reject")}
                        fullWidth
                      >
                        Reject
                      </Button>
                    </Group>
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </Table.ScrollContainer>

        {requests.length === 0 && (
          <Text mt="xl" color="dimmed">
            No official changes are waiting for review.
          </Text>
        )}
      </Paper>
    </Container>
  );
}
