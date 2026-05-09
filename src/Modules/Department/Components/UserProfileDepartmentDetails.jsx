import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import {
  Alert,
  Badge,
  Button,
  Checkbox,
  Container,
  Paper,
  Stack,
  Text,
  TextInput,
  Title,
} from "@mantine/core";
import { host } from "../../../routes/globalRoutes";

function normalizedDepartment(branch) {
  if ((branch || "").toUpperCase() === "DS") return "Design";
  if ((branch || "").toUpperCase() === "NS") return "Natural Science";
  return branch || "";
}

function isAllowedRole(role) {
  const normalizedRole = String(role || "").toLowerCase();
  return normalizedRole.includes("hod") || normalizedRole.includes("dept_admin") || normalizedRole.includes("deptadmin");
}

export default function UserProfileDepartmentDetails({ branch }) {
  const selectedRole = useSelector((state) => state.user.role);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [username, setUsername] = useState("");
  const [profileName, setProfileName] = useState("");
  const [profileEmail, setProfileEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [departmentEmail, setDepartmentEmail] = useState("");
  const [officialChange, setOfficialChange] = useState(true);

  const department = useMemo(() => normalizedDepartment(branch), [branch]);
  const allowed = isAllowedRole(selectedRole);

  useEffect(() => {
    const token = localStorage.getItem("authToken");
    if (!token) return;

    const fetchData = async () => {
      try {
        const [profileResponse, informationResponse] = await Promise.all([
          axios.get(`${host}/dep/api/dept-details/`, {
            headers: { Authorization: `Token ${token}` },
          }),
          axios.get(`${host}/dep/api/information/`, {
            headers: { Authorization: `Token ${token}` },
          }),
        ]);

        const profileData = profileResponse.data || {};
        setUsername(profileData.username || "");
        setProfileName(profileData.full_name || "");
        setProfileEmail(profileData.email || "");

        const departmentInfo = (informationResponse.data || []).find((item) => {
          const value = String(item.department || item.department_name || "").toLowerCase();
          return value === String(department || "").toLowerCase();
        });

        if (departmentInfo) {
          setPhoneNumber(departmentInfo.phone_number || "");
          setDepartmentEmail(departmentInfo.email || "");
        }
      } catch (fetchError) {
        const errorResponse = fetchError.response?.data || fetchError.message;
        setError(errorResponse?.error || "Unable to load department settings.");
      }
    };

    fetchData();
  }, [department]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");

    if (!allowed) {
      setError("Only Dept_Admin or HOD can initiate these updates.");
      return;
    }

    try {
      setLoading(true);
      const token = localStorage.getItem("authToken");
      const response = await axios.put(
        `${host}/dep/api/information/update-create/`,
        {
          department,
          phone_number: phoneNumber,
          email: departmentEmail,
          profile_name: profileName,
          profile_email: profileEmail,
          is_official: officialChange,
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
      if (data.pending_approval) {
        setMessage("Official change submitted. Request is pending HOD approval.");
      } else {
        setMessage("Department and profile details updated successfully.");
      }
    } catch (submitError) {
      const errorResponse = submitError.response?.data || submitError.message;
      setError(errorResponse?.error || errorResponse?.detail || "Failed to submit changes.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container size="sm" py="xl">
      <Paper withBorder shadow="sm" p="xl" radius="md">
        <Title order={2} mb="md">
          User Profile and Department Details
        </Title>

        <Text size="sm" color="dimmed" mb="md">
          Update department contact and user profile fields. Official changes will be submitted for HOD approval.
        </Text>

        {!allowed && (
          <Alert color="yellow" mb="md">
            You can view details, but only Dept_Admin or HOD can submit updates.
          </Alert>
        )}

        {message && (
          <Alert color="green" mb="md">
            {message}
          </Alert>
        )}

        {error && (
          <Alert color="red" mb="md">
            {error}
          </Alert>
        )}

        <form onSubmit={handleSubmit}>
          <Stack spacing="sm">
            <Badge color="blue" variant="light">Department: {department || "N/A"}</Badge>
            <TextInput label="Username" value={username} readOnly />
            <TextInput
              label="Profile Name"
              value={profileName}
              onChange={(event) => setProfileName(event.currentTarget.value)}
              placeholder="Enter full name"
            />
            <TextInput
              label="Profile Email"
              value={profileEmail}
              onChange={(event) => setProfileEmail(event.currentTarget.value)}
              placeholder="Enter profile email"
            />
            <TextInput
              label="Department Phone"
              value={phoneNumber}
              onChange={(event) => setPhoneNumber(event.currentTarget.value)}
              placeholder="Enter department phone number"
            />
            <TextInput
              label="Department Email"
              value={departmentEmail}
              onChange={(event) => setDepartmentEmail(event.currentTarget.value)}
              placeholder="Enter department email"
            />

            <Checkbox
              checked={officialChange}
              onChange={(event) => setOfficialChange(event.currentTarget.checked)}
              label="Mark as official data change (requires HOD approval)"
            />

            <Button type="submit" loading={loading} disabled={!allowed}>
              Submit Changes
            </Button>
          </Stack>
        </form>
      </Paper>
    </Container>
  );
}
