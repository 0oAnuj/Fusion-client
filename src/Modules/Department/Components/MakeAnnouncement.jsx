   import React, { useState } from "react";
import axios from "axios";
import {
  Textarea,
  Select,
  Button,
  Notification,
  Title,
  Paper,
  Stack,
  Container,
} from "@mantine/core";
import { host } from "../../../routes/globalRoutes";

export default function MakeAnnouncement() {
  const [programme, setProgramme] = useState("");
  const [batch, setBatch] = useState("");
  const [department, setDepartment] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  const getBackendError = (errorResponse) => {
    if (!errorResponse) return null;
    if (typeof errorResponse === "string") return errorResponse;
    if (typeof errorResponse === "object") {
      if (errorResponse.error) return errorResponse.error;
      if (errorResponse.detail) return errorResponse.detail;
      if (errorResponse.message) return errorResponse.message;

      const firstKey = Object.keys(errorResponse)[0];
      if (firstKey) {
        const value = errorResponse[firstKey];
        if (Array.isArray(value) && value.length > 0) return String(value[0]);
        if (value) return String(value);
      }
    }
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage("");
    setIsSuccess(false);

    // Validate fields
    if (!programme || !batch || !department || !announcement) {
      setErrorMessage("All fields are required.");
      setLoading(false);
      return;
    }

    const rawToken =
      localStorage.getItem("authToken") || localStorage.getItem("token");
    const token = rawToken && rawToken !== "undefined" && rawToken !== "null"
      ? rawToken.trim()
      : "";

    if (!token) {
      setErrorMessage("Authentication token is missing.");
      setLoading(false);
      return;
    }

    const url = `${host}/dep/api/announcements/`;

    const formData = new FormData();
    formData.append("programme", programme);
    formData.append("batch", batch);
    formData.append("department", department);
    formData.append("message", announcement);
    formData.append("announcement", announcement);

    try {
      let response;

      try {
        response = await axios.post(url, formData, {
          headers: {
            Authorization: `Token ${token}`,
          },
          withCredentials: true,
        });
      } catch (primaryError) {
        const backendError = getBackendError(primaryError.response?.data);
        const isAuthError = primaryError.response?.status === 401
          || (backendError || "").toLowerCase().includes("authentication required");

        if (!isAuthError) {
          throw primaryError;
        }

        // Retry using session authentication in case backend expects login cookie.
        response = await axios.post(url, formData, {
          withCredentials: true,
        });
      }

      if (response.status === 201) {
        setIsSuccess(true);
        setTimeout(() => {
          setProgramme("");
          setBatch("");
          setDepartment("");
          setAnnouncement("");
        }, 2000);
      }
    } catch (error) {
      const errorResponse = error.response?.data || error.message;
      const backendError = getBackendError(errorResponse);
      setErrorMessage(
        backendError ||
          "Error creating announcement. Please try again.",
      );
      if ((backendError || "").toLowerCase().includes("authentication required")) {
        setErrorMessage("Authentication required. Please log out and log in again, then retry.");
      }
      console.error("Error creating announcement:", errorResponse);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container size="sm" py="xl">
      <Paper shadow="md" radius="md" p="xl" withBorder>
        <Title order={2} mb="md">
          Make an Announcement
        </Title>

        {errorMessage && (
          <Notification color="red" title="Error" mb="md">
            {errorMessage}
          </Notification>
        )}

        <form onSubmit={handleSubmit}>
          <Stack spacing="md">
            <Select
              label="Programme"
              placeholder="Select Programme Type"
              value={programme}
              onChange={(value) => setProgramme(value || "")}
              data={["M.Tech", "B.Tech", "PhD", "Other"]}
              required
            />

            <Select
              label="Batch"
              placeholder="Select Batch"
              value={batch}
              onChange={(value) => setBatch(value || "")}
              data={["All", "Year-1", "Year-2", "Year-3", "Year-4"]}
              required
            />

            <Select
              label="Department"
              placeholder="Select Department"
              value={department}
              onChange={(value) => setDepartment(value || "")}
              data={[
                "ALL",
                "CSE",
                "ECE",
                "ME",
                "SM",
                "Natural Science",
                "Design",
              ]}
              required
            />

            <Textarea
              label="Announcement Details"
              placeholder="What is the Announcement?"
              value={announcement}
              onChange={(event) => setAnnouncement(event.currentTarget.value)}
              required
              autosize
              minRows={3}
            />

            <Button
              type="submit"
              fullWidth
              loading={loading}
              size="md"
              style={{
                backgroundColor: isSuccess ? "#2BB673" : undefined,
                color: isSuccess ? "black" : "white",
              }}
            >
              {loading ? "Submitting..." : isSuccess ? "Submitted" : "Submit"}
            </Button>
          </Stack>
        </form>
      </Paper>
    </Container>
  );
}
