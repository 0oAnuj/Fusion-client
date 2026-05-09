import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import {
  Container,
  Paper,
  Title,
  Table,
  Button,
  Stack,
  Text,
  Badge,
  Notification,
  Modal,
  TextInput,
  Group,
} from "@mantine/core";
import { useSelector } from "react-redux";
import { host } from "../../../routes/globalRoutes";

export default function ManageAnnouncements({ branch }) {
  const selectedRole = useSelector((state) => state.user.role);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState(null);
  const [editedMessage, setEditedMessage] = useState("");

  const fetchAnnouncements = async () => {
    try {
      setLoading(true);
      setError("");
      const token = localStorage.getItem("authToken");
      const response = await fetch(`${host}/dep/api/ann-data/${branch}/`, {
        headers: {
          ...(token ? { Authorization: `Token ${token}` } : {}),
        },
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || "Failed to load announcements.");
      }
      setAnnouncements(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Unable to load announcements.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  }, [branch]);

  const handleRemove = async (id) => {
    try {
      setError("");
      const token = localStorage.getItem("authToken");
      const response = await fetch(`${host}/dep/api/announcements/${id}/delete/`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Token ${token}` } : {}),
        },
        body: JSON.stringify({
          selectedRole,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || "Failed to remove announcement.");
      }

      setAnnouncements((current) => current.filter((item) => item.id !== id));
    } catch (err) {
      setError(err.message || "Unable to remove announcement.");
    }
  };

  const handleHide = async (id) => {
    try {
      setError("");
      const token = localStorage.getItem("authToken");
      const response = await fetch(`${host}/dep/api/announcements/${id}/hide/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Token ${token}` } : {}),
        },
        body: JSON.stringify({
          selectedRole,
          is_hidden: true,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || "Failed to hide announcement.");
      }

      setAnnouncements((current) =>
        current.map((item) =>
          item.id === id ? { ...item, is_hidden: true } : item
        )
      );
    } catch (err) {
      setError(err.message || "Unable to hide announcement.");
    }
  };

  const handleEditOpen = (announcement) => {
    setEditingAnnouncement(announcement);
    setEditedMessage(announcement.message);
    setEditModalOpen(true);
  };

  const handleEditSave = async () => {
    if (!editingAnnouncement) return;

    try {
      setError("");
      const token = localStorage.getItem("authToken");
      const response = await fetch(
        `${host}/dep/api/announcements/${editingAnnouncement.id}/edit/`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Token ${token}` } : {}),
          },
          body: JSON.stringify({
            selectedRole,
            message: editedMessage,
          }),
        }
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || "Failed to edit announcement.");
      }

      setAnnouncements((current) =>
        current.map((item) =>
          item.id === editingAnnouncement.id
            ? { ...item, message: editedMessage }
            : item
        )
      );
      setEditModalOpen(false);
      setEditingAnnouncement(null);
      setEditedMessage("");
    } catch (err) {
      setError(err.message || "Unable to edit announcement.");
    }
  };

  const handleEditClose = () => {
    setEditModalOpen(false);
    setEditingAnnouncement(null);
    setEditedMessage("");
  };

  return (
    <Container size="xl" py="xl">
      <Paper withBorder shadow="sm" p="xl" radius="md">
        <Title order={2} mb="md">
          Remove Announcement
        </Title>

        <Text color="dimmed" mb="lg">
          Choose announcements that should be removed from the department portal.
        </Text>

        {error && (
          <Notification color="red" mb="md">
            {error}
          </Notification>
        )}

        {loading ? (
          <Text color="dimmed">Loading announcements...</Text>
        ) : (
          <Table.ScrollContainer minWidth={920}>
            <Table
              highlightOnHover
              striped
              withTableBorder
              verticalSpacing="sm"
              style={{ tableLayout: "fixed" }}
            >
              <Table.Thead>
                <Table.Tr>
                  <Table.Th style={{ width: "38%", textAlign: "left" }}>Title</Table.Th>
                  <Table.Th style={{ width: "14%", textAlign: "left" }}>Date</Table.Th>
                  <Table.Th style={{ width: "12%", textAlign: "left" }}>Department</Table.Th>
                  <Table.Th style={{ width: "10%", textAlign: "center" }}>Status</Table.Th>
                  <Table.Th style={{ width: "26%", textAlign: "center" }}>Action</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
              {announcements.map((announcement) => (
                <Table.Tr key={announcement.id}>
                  <Table.Td style={{ textAlign: "left", wordBreak: "break-word" }}>
                    {announcement.message || "No title"}
                  </Table.Td>
                  <Table.Td style={{ textAlign: "left" }}>
                    {announcement.ann_date?.slice?.(0, 10) || "-"}
                  </Table.Td>
                  <Table.Td style={{ textAlign: "left" }}>{announcement.department}</Table.Td>
                  <Table.Td style={{ textAlign: "center" }}>
                    <Badge color={announcement.is_hidden ? "gray" : "green"} variant="light">
                      {announcement.is_hidden ? "Hidden" : "Active"}
                    </Badge>
                  </Table.Td>
                  <Table.Td style={{ textAlign: "center" }}>
                    <Group justify="center" wrap="nowrap" gap="xs">
                      <Button
                        size="xs"
                        color="blue"
                        onClick={() => handleEditOpen(announcement)}
                        style={{ flex: 1, minWidth: 65 }}
                      >
                        Edit
                      </Button>
                      <Button
                        size="xs"
                        color="yellow"
                        onClick={() => handleHide(announcement.id)}
                        style={{ flex: 1, minWidth: 65 }}
                      >
                        Hide
                      </Button>
                      <Button
                        size="xs"
                        color="red"
                        onClick={() => handleRemove(announcement.id)}
                        style={{ flex: 1, minWidth: 70 }}
                      >
                        Delete
                      </Button>
                    </Group>
                  </Table.Td>
                </Table.Tr>
              ))}
              </Table.Tbody>
            </Table>
          </Table.ScrollContainer>
        )}

        {announcements.length === 0 && (
          <Stack align="center" mt="xl">
            <Text color="dimmed">No announcements available to remove.</Text>
          </Stack>
        )}
      </Paper>

      <Modal
        opened={editModalOpen}
        onClose={handleEditClose}
        title="Edit Announcement"
        centered
      >
        <Stack gap="md">
          <TextInput
            label="Announcement Title"
            placeholder="Enter announcement title"
            value={editedMessage}
            onChange={(e) => setEditedMessage(e.currentTarget.value)}
            maxLength={200}
          />
          <Group justify="flex-end" gap="md">
            <Button variant="outline" onClick={handleEditClose}>
              Cancel
            </Button>
            <Button color="blue" onClick={handleEditSave}>
              Save Changes
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Container>
  );
}

ManageAnnouncements.propTypes = {
  branch: PropTypes.string.isRequired,
};
