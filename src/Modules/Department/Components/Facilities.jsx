import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import axios from "axios";
import PropTypes from "prop-types";
import {
  Button,
  Paper,
  Text,
  Container,
  Loader,
  Box,
  Grid,
  Card,
  Title,
  Image,
  Center,
} from "@mantine/core";

import FacilitiesDescriptive from "./FacilitiesDescriptive.jsx";
import EditFacilities from "./EditFacilities.jsx";
import { host } from "../../../routes/globalRoutes/index.jsx";

// CSE Facilities Images
import itLabImg from "../../../assets/CSE_Facilities/itlab.jpg";
import cvLabImg from "../../../assets/CSE_Facilities/imageandcomputervisionlab.jpg";
import serverRoomImg from "../../../assets/CSE_Facilities/serverroom.jpg";
import thinkeringLabImg from "../../../assets/CSE_Facilities/thinkeringlab.jpg";
import mtechLabImg from "../../../assets/CSE_Facilities/mtechlab.jpg";
import researchLabImg from "../../../assets/CSE_Facilities/researchlab.jpg";

function branchVariants(branch) {
  if (branch === "DS" || branch === "Design") return ["DS", "Design"];
  if (branch === "Natural Science" || branch === "NS") {
    return ["Natural Science", "NS"];
  }
  return [branch];
}

function matchesBranch(value, branch) {
  if (!value) return false;
  return branchVariants(branch).some(
    (candidate) => String(value).toLowerCase() === candidate.toLowerCase(),
  );
}

function Facilities({ branch }) {
  const [isEditing, setIsEditing] = useState(false);
  const [facilities, setFacilities] = useState([]);
  const [loading, setLoading] = useState(true);
  const role = useSelector((state) => state.user.role);

  useEffect(() => {
    const fetchFacilities = async () => {
      const token = localStorage.getItem("authToken");
      try {
        const response = await axios.get(`${host}/dep/api/facilities/`, {
          headers: {
            Authorization: `Token ${token}`,
          },
        });
        setFacilities(Array.isArray(response.data) ? response.data : []);
      } catch (error) {
        console.error("Error fetching facilities:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchFacilities();
  }, []);

  const filteredFacilities = facilities.filter((facility) =>
    matchesBranch(facility.branch || facility.department, branch),
  );

  const handleEditClick = () => {
    setIsEditing(true);
  };

  const isEditButtonVisible = () => {
    const roleKey = (role || "").toLowerCase();
    return ["hod", "dept_admin", "deptadmin", "admin"].includes(roleKey);
  };

  return (
    <Container size="lg" p="md">
      {isEditing ? (
        <EditFacilities branch={branch} setIsEditing={setIsEditing} />
      ) : (
        <Box>
          <FacilitiesDescriptive branch={branch} />

          {/* Static CSE Facilities (from images) */}
          {branch && branch.toLowerCase().includes("cse") && (
            <>
              <Title order={2} mt="xl" mb="md" ta="center" c="dark.8" style={{ letterSpacing: "0.08em", fontWeight: 600 }}>
                Additional CSE Department Facilities
              </Title>
              <Grid gutter="xl">
                <Grid.Col span={{ base: 12, sm: 6, md: 4 }}>
                  <Card shadow="sm" radius="sm" padding={0} withBorder style={{ overflow: "hidden", background: "#ffffff" }}>
                    <Image src={itLabImg} alt="IT Laboratory" height={250} fit="cover" fallbackSrc="https://placehold.co/800x450?text=IT+Lab" />
                    <Box px="md" py="sm" style={{ borderTop: "1px solid #e9ecef", background: "#f8f9fa", textAlign: "center" }}>
                      <Text fw={700} c="dark.7" size="xl">IT Laboratory</Text>
                      <Text c="dimmed" size="sm">Location: CC Building</Text>
                      <Text c="dimmed" size="sm">Quantity: 20+ workstations</Text>
                    </Box>
                  </Card>
                </Grid.Col>
                <Grid.Col span={{ base: 12, sm: 6, md: 4 }}>
                  <Card shadow="sm" radius="sm" padding={0} withBorder style={{ overflow: "hidden", background: "#ffffff" }}>
                    <Image src={cvLabImg} alt="Computer Vision Laboratory" height={250} fit="cover" fallbackSrc="https://placehold.co/800x450?text=Computer+Vision+Lab" />
                    <Box px="md" py="sm" style={{ borderTop: "1px solid #e9ecef", background: "#f8f9fa", textAlign: "center" }}>
                      <Text fw={700} c="dark.7" size="xl">Image & Computer Vision Lab</Text>
                      <Text c="dimmed" size="sm">Location: CC Building</Text>
                      <Text c="dimmed" size="sm">Quantity: 40+ workstations</Text>
                    </Box>
                  </Card>
                </Grid.Col>
                <Grid.Col span={{ base: 12, sm: 6, md: 4 }}>
                  <Card shadow="sm" radius="sm" padding={0} withBorder style={{ overflow: "hidden", background: "#ffffff" }}>
                    <Image src={serverRoomImg} alt="Server Room" height={250} fit="cover" fallbackSrc="https://placehold.co/800x450?text=Server+Room" />
                    <Box px="md" py="sm" style={{ borderTop: "1px solid #e9ecef", background: "#f8f9fa", textAlign: "center" }}>
                      <Text fw={700} c="dark.7" size="xl">Server & Networking Room</Text>
                      <Text c="dimmed" size="sm">Location: CC Building</Text>
                      <Text c="dimmed" size="sm">Quantity: Multiple racks & servers</Text>
                    </Box>
                  </Card>
                </Grid.Col>
                <Grid.Col span={{ base: 12, sm: 6, md: 4 }}>
                  <Card shadow="sm" radius="sm" padding={0} withBorder style={{ overflow: "hidden", background: "#ffffff" }}>
                    <Image src={thinkeringLabImg} alt="Thinkering Lab" height={250} fit="cover" fallbackSrc="https://placehold.co/800x450?text=Thinkering+Lab" />
                    <Box px="md" py="sm" style={{ borderTop: "1px solid #e9ecef", background: "#f8f9fa", textAlign: "center" }}>
                      <Text fw={700} c="dark.7" size="xl">Thinkering Lab</Text>
                      <Text c="dimmed" size="sm">Location: CC Building</Text>
                      <Text c="dimmed" size="sm">Quantity: Multiple workstations</Text>
                    </Box>
                  </Card>
                </Grid.Col>
                <Grid.Col span={{ base: 12, sm: 6, md: 4 }}>
                  <Card shadow="sm" radius="sm" padding={0} withBorder style={{ overflow: "hidden", background: "#ffffff" }}>
                    <Image src={mtechLabImg} alt="MTech Research Lab" height={250} fit="cover" fallbackSrc="https://placehold.co/800x450?text=MTech+Lab" />
                    <Box px="md" py="sm" style={{ borderTop: "1px solid #e9ecef", background: "#f8f9fa", textAlign: "center" }}>
                      <Text fw={700} c="dark.7" size="xl">M.Tech Research Lab</Text>
                      <Text c="dimmed" size="sm">Location: CC Building</Text>
                      <Text c="dimmed" size="sm">Quantity: 15+ workstations</Text>
                    </Box>
                  </Card>
                </Grid.Col>
                <Grid.Col span={{ base: 12, sm: 6, md: 4 }}>
                  <Card shadow="sm" radius="sm" padding={0} withBorder style={{ overflow: "hidden", background: "#ffffff" }}>
                    <Image src={researchLabImg} alt="Research Laboratory" height={250} fit="cover" fallbackSrc="https://placehold.co/800x450?text=Research+Lab" />
                    <Box px="md" py="sm" style={{ borderTop: "1px solid #e9ecef", background: "#f8f9fa", textAlign: "center" }}>
                      <Text fw={700} c="dark.7" size="xl">Research Laboratory</Text>
                      <Text c="dimmed" size="sm">Location: CC Building</Text>
                      <Text c="dimmed" size="sm">Quantity: 25+ workstations</Text>
                    </Box>
                  </Card>
                </Grid.Col>
              </Grid>
            </>
          )}

          {isEditButtonVisible() && (
            <Box
              mt="xl"
              style={{ display: "flex", justifyContent: "flex-end" }}
            >
              <Button
                onClick={handleEditClick}
                variant="filled"
                color="blue"
                radius="md"
                size="md"
              >
                Edit
              </Button>
            </Box>
          )}
        </Box>
      )}
    </Container>
  );
}

Facilities.propTypes = {
  branch: PropTypes.string.isRequired,
};

export default Facilities;
