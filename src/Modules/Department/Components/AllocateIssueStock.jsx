import React, { useEffect, useState } from "react";
import {
  Container,
  Paper,
  Title,
  Select,
  NumberInput,
  Button,
  Notification,
  Textarea,
  Stack,
  Text,
} from "@mantine/core";
import { useSelector } from "react-redux";
import { allocateStock, fetchStockRequests } from "../api";

const stockItems = [
  { value: "Computer", label: "Computer" },
  { value: "Projector", label: "Projector" },
  { value: "Arduino Kits", label: "Arduino Kits" },
  { value: "Keyboard", label: "Keyboard" },
  { value: "Mouse", label: "Mouse" },
];

export default function AllocateIssueStock() {
  const selectedRole = useSelector((state) => state.user.role);
  const [approvedRequests, setApprovedRequests] = useState([]);
  const [selectedRequestId, setSelectedRequestId] = useState(null);
  const [loadingRequests, setLoadingRequests] = useState(true);
  const [item, setItem] = useState("Computer");
  const [quantity, setQuantity] = useState(1);
  const [department, setDepartment] = useState("CSE");
  const [notes, setNotes] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchApprovedRequests = async () => {
    try {
      setLoadingRequests(true);
      const data = await fetchStockRequests({ status: "Approved" });

      setApprovedRequests(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Unable to load approved stock requests.");
    } finally {
      setLoadingRequests(false);
    }
  };

  useEffect(() => {
    fetchApprovedRequests();
  }, []);

  const requestOptions = approvedRequests.map((request) => ({
    value: String(request.id),
    label: `${request.item_name} x ${request.quantity} (${request.department}) - ${request.requested_by || "Unknown"}`,
  }));

  const itemOptions = Array.from(
    new Set([
      ...stockItems.map((stockItem) => stockItem.value),
      ...approvedRequests.map((request) => request.item_name).filter(Boolean),
    ]),
  ).map((value) => ({ value, label: value }));

  const handleRequestChange = (value) => {
    setSelectedRequestId(value);
    const selectedRequest = approvedRequests.find((request) => String(request.id) === String(value));
    if (!selectedRequest) {
      return;
    }

    setItem(selectedRequest.item_name || "Computer");
    setQuantity(selectedRequest.quantity || 1);
    setDepartment(selectedRequest.department || "CSE");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!item || !quantity || !department) {
      setError("Please complete the allocation details first.");
      return;
    }

    setSubmitting(true);

    try {
      await allocateStock({
        requestId: selectedRequestId,
        selectedRole,
        item,
        quantity,
        department,
        notes: notes.trim(),
      });

      setMessage(`Allocated ${quantity} ${item}(s) to ${department} successfully.`);
      setSelectedRequestId(null);
      setQuantity(1);
      setNotes("");
      fetchApprovedRequests();
    } catch (err) {
      setError(err.message || "Unable to allocate stock.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container size="sm" py="xl">
      <Paper withBorder shadow="sm" p="xl" radius="md">
        <Title order={2} mb="md">
          Allocate and Issue Stock
        </Title>

        {message && (
          <Notification color="green" mb="md">
            {message}
          </Notification>
        )}

        {error && (
          <Notification color="red" mb="md">
            {error}
          </Notification>
        )}

        <form onSubmit={handleSubmit}>
          <Stack spacing="md">
            <Select
              label="Approved Request"
              placeholder={loadingRequests ? "Loading approved requests..." : "Select approved request"}
              data={requestOptions}
              value={selectedRequestId}
              onChange={handleRequestChange}
              searchable
              clearable
            />
            {selectedRequestId && (
              <Text size="sm" c="dimmed">
                This allocation will mark the selected approved request as Allocated.
              </Text>
            )}
            <Select
              label="Select Item"
              data={itemOptions}
              value={item}
              onChange={(value) => setItem(value || "Computer")}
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
              data={[
                { value: "CSE", label: "CSE" },
                { value: "ECE", label: "ECE" },
                { value: "ME", label: "ME" },
                { value: "SM", label: "SM" },
                { value: "BDES", label: "Design" },
                { value: "LA", label: "Liberal Arts" },
                { value: "NS", label: "Natural Science" },
              ]}
              value={department}
              onChange={(value) => setDepartment(value || "CSE")}
              required
            />
            <Textarea
              label="Notes"
              placeholder="Optional allocation notes"
              value={notes}
              onChange={(event) => setNotes(event.currentTarget.value)}
              autosize
              minRows={3}
            />
            <Button type="submit" fullWidth loading={submitting}>
              Allocate Stock
            </Button>
          </Stack>
        </form>
      </Paper>
    </Container>
  );
}
