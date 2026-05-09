/* eslint-disable no-return-assign */
import React, { lazy, Suspense, useState, useEffect } from "react";
import { useSelector } from "react-redux";
import {
  Container,
  Group,
  Loader,
  Text,
  Paper,
  Stack,
  Select,
} from "@mantine/core";
import axios from "axios";
import { host } from "../../../routes/globalRoutes";

const DeptTabs = lazy(() => import("./DeptTabs"));

const departments = [
  { title: "CSE Department", id: "3", code: "CSE" },
  { title: "ECE Department", id: "4", code: "ECE" },
  { title: "ME Department", id: "5", code: "ME" },
  { title: "SM Department", id: "6", code: "SM" },
  { title: "Design Department", id: "7", code: "DS" },
  { title: "Liberal Arts Department", id: "8", code: "LA" },
  { title: "NaturalScience", id: "9", code: "NS" },
];

export default function LandingPage() {
  const role = useSelector((state) => state.user.role);
  const [branch, setBranch] = useState(null);
  const [activeTab, setActiveTab] = useState("3");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const roleKey = (role || "").toLowerCase();
  const canSwitchDepartment =
    roleKey === "admin" || roleKey === "superadmin";

  useEffect(() => {
    const fetchUserDepartment = async () => {
      try {
        const response = await axios.get(`${host}/dep/api/dep-main/`);
        const { department } = response.data;
        setBranch(department?.toUpperCase());
      } catch (err) {
        console.error("Backend error:", err);
        setError("Failed to fetch department data");
      } finally {
        setLoading(false);
      }
    };

    fetchUserDepartment();
  }, []);

  useEffect(() => {
    if (!branch) return;
    const deptTab = departments.find((d) => d.code === branch)?.id;
    setActiveTab(deptTab || departments[0].id);
  }, [branch]);

  const selectedDepartment = departments.find((dept) => dept.id === activeTab);

  const renderTabContent = () => (
    <Suspense fallback={<Loader />}>
      {selectedDepartment ? (
        <DeptTabs key={selectedDepartment.id} branch={selectedDepartment.code} initialTab="about" />
      ) : (
        <Text c="dimmed">No department available.</Text>
      )}
    </Suspense>
  );

  if (loading) return <Loader />;
  if (error) return <Text color="red">{error}</Text>;

  return (
    <Container fluid px="md" py="md">
      <Stack gap="sm" mb="md">
        <Text fw={700} size="30px">
          Department Portal
        </Text>
        <Group gap={8}>
          <Text fw={600}>Department</Text>
          <Text c="dimmed">&gt;</Text>
          <Text fw={600} c="dark.6">
            {selectedDepartment?.title || "Department"}
          </Text>
        </Group>
      </Stack>

      {canSwitchDepartment ? (
        <Group mb="md" align="end" gap="md">
          <Select
            label="Switch Department"
            placeholder="Choose department"
            value={activeTab}
            onChange={(value) => value && setActiveTab(value)}
            data={departments.map((dept) => ({ value: dept.id, label: dept.title }))}
            searchable
            w={320}
          />
        </Group>
      ) : null}

      <Paper withBorder radius="md" p="md" style={{ background: "#fbfcfe" }}>
        {renderTabContent()}
      </Paper>
    </Container>
  );
}