import React, { useState } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import {
  Container,
  Paper,
  Title,
  Textarea,
  TextInput,
  Select,
  Button,
  Notification,
  Stack,
} from "@mantine/core";
import { host } from "../../../routes/globalRoutes";

const recipients = [
  { value: "all", label: "All Users" },
  { value: "faculty", label: "Faculty" },
  { value: "students", label: "Students" },
  { value: "admins", label: "Admins" },
];

export default function SendSystemNotifications() {
  const selectedRole = useSelector((state) => state.user.role);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [recipient, setRecipient] = useState("all");
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSuccess("");
    setError("");

    if (!title || !message || !recipient) {
      setError("Please complete all fields before sending.");
      return;
    }

    try {
      setLoading(true);
      const token = localStorage.getItem("authToken");

      const response = await axios.post(
        `${host}/dep/api/system-notifications/`,
        {
          title: title.trim(),
          message: message.trim(),
          recipient,
          selectedRole,
        },
        {
          headers: {
            ...(token ? { Authorization: `Token ${token}` } : {}),
            "Content-Type": "application/json",
          },
        },
      );

      const data = response.data || {};
      if (data.warning) {
        setError(data.warning);
      }

      if (data.queued) {
        setSuccess(`Notification queued for ${recipient}. Target users: ${data.dispatched ?? 0}`);
      } else {
        setSuccess(`Notification sent to ${recipient}. Dispatched: ${data.dispatched ?? 0}`);
      }
      setTitle("");
      setMessage("");
      setRecipient("all");
    } catch (err) {
      const errorResponse = err.response?.data || err.message;
      setError(errorResponse?.error || errorResponse?.detail || "Failed to send notification.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container size="sm" py="xl">
      <Paper withBorder shadow="sm" p="xl" radius="md">
        <Title order={2} mb="md">
          Send System Notifications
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
              label="Notification Title"
              placeholder="Enter notification title"
              value={title}
              onChange={(event) => setTitle(event.currentTarget.value)}
              required
            />

            <Textarea
              label="Notification Message"
              placeholder="Enter the message to send"
              value={message}
              onChange={(event) => setMessage(event.currentTarget.value)}
              required
              minRows={4}
            />

            <Select
              label="Send To"
              data={recipients}
              value={recipient}
              onChange={(value) => setRecipient(value || "all")}
              required
            />

            <Button type="submit" fullWidth loading={loading}>
              Send Notification
            </Button>
          </Stack>
        </form>
      </Paper>
    </Container>
  );
}
