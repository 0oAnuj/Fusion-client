import React, { useEffect, useState } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import {
  Alert,
  Badge,
  Button,
  Group,
  Select,
  Stack,
  Table,
  Text,
  Title,
} from "@mantine/core";
import { host } from "../../../routes/globalRoutes";

const statusColor = {
  pending: "yellow",
  approved: "green",
  rejected: "red",
};

export default function OfficialChangeHistory() {
  const selectedRole = useSelector((state) => state.user.role);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const fetchHistory = async (status = statusFilter) => {
    const token = localStorage.getItem("authToken");
    setError("");
    setLoading(true);

    try {
      const response = await axios.get(
        `${host}/dep/api/official-change-requests/my/`,
        {
          headers: {
            ...(token ? { Authorization: `Token ${token}` } : {}),
          },
          params: {
            selectedRole,
            status,
          },
        },
      );

      setRecords(Array.isArray(response.data) ? response.data : []);
    } catch (fetchError) {
      const errorResponse = fetchError.response?.data || fetchError.message;
      setError(errorResponse?.error || "Failed to fetch official change history.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory("All");
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFilterChange = (value) => {
    const normalized = value || "All";
    setStatusFilter(normalized);
    fetchHistory(normalized);
  };

  return (
    <Stack gap="md">
      <Title order={3}>Official Change History</Title>

      <Group justify="space-between" align="end">
        <Select
          label="Status"
          value={statusFilter}
          onChange={handleFilterChange}
          data={[
            { value: "All", label: "All" },
            { value: "Pending", label: "Pending" },
            { value: "Approved", label: "Approved" },
            { value: "Rejected", label: "Rejected" },
          ]}
          w={220}
        />
        <Button variant="light" onClick={() => fetchHistory(statusFilter)} loading={loading}>
          Refresh
        </Button>
      </Group>

      {error && <Alert color="red">{error}</Alert>}
      {loading && <Alert color="blue">Loading history...</Alert>}

      <Table.ScrollContainer minWidth={980}>
        <Table striped highlightOnHover withTableBorder verticalSpacing="sm">
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Request ID</Table.Th>
              <Table.Th>Requested At</Table.Th>
              <Table.Th>Department</Table.Th>
              <Table.Th>Changes</Table.Th>
              <Table.Th style={{ textAlign: "center" }}>Status</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {records.map((record) => {
              const state = String(record.status || "Pending").toLowerCase();
              return (
                <Table.Tr key={record.id}>
                  <Table.Td>#{record.id}</Table.Td>
                  <Table.Td>{record.requested_at ? new Date(record.requested_at).toLocaleString() : "-"}</Table.Td>
                  <Table.Td>{record.department || "-"}</Table.Td>
                  <Table.Td>
                    <Text size="sm">Phone: {record.proposed_changes?.phone_number || "-"}</Text>
                    <Text size="sm">Dept Email: {record.proposed_changes?.email || "-"}</Text>
                    <Text size="sm">Profile Name: {record.proposed_changes?.profile_name || "-"}</Text>
                    <Text size="sm">Profile Email: {record.proposed_changes?.profile_email || "-"}</Text>
                  </Table.Td>
                  <Table.Td>
                    <Group justify="center">
                      <Badge color={statusColor[state] || "gray"} variant="light">{record.status || "Pending"}</Badge>
                    </Group>
                  </Table.Td>
                </Table.Tr>
              );
            })}
          </Table.Tbody>
        </Table>
      </Table.ScrollContainer>

      {!loading && records.length === 0 && (
        <Text c="dimmed">No official change requests found for the selected filter.</Text>
      )}
    </Stack>
  );
}
