import React from "react";
import { Container, Paper, Title, Text, Button, Stack, Badge } from "@mantine/core";

export default function ManageTimetable({ branch }) {
  const timetableLink = {
    CSE: "https://drive.google.com/file/d/1EUdAlUYNZ-fKKlim46AZOVCMEgts6IBx/view?usp=drive_link",
    ECE: "https://drive.google.com/file/d/1EQpk2d2MWSpxAtu-3mwQ5IzI8796FLeH/view?usp=drive_link",
    ME: "https://drive.google.com/file/d/1EUPJ4uovg7DdUsLwjHwSUOxNDKwpR3aV/view?usp=sharing",
    SM: "https://drive.google.com/file/d/1EZHI-roNjh50DrlIup8h1s8TpnTonORo/view?usp=drive_link",
    DS: "https://drive.google.com/file/d/1PTF1d6gE2RmSqp6sUWGgoLCp1NlvLGVM/view",
    LA: "https://drive.google.com/file/d/1PTF1d6gE2RmSqp6sUWGgoLCp1NlvLGVM/view",
    NS: "https://drive.google.com/file/d/1PTF1d6gE2RmSqp6sUWGgoLCp1NlvLGVM/view",
  };

  return (
    <Container size="sm" py="xl">
      <Paper withBorder shadow="sm" p="xl" radius="md">
        <Title order={2} mb="md">
          Manage Timetable
        </Title>

        <Text mb="md">
          View or update the current timetable for the {branch} department.
        </Text>

        <Stack spacing="md">
          <Text>
            Current timetable for {branch} department is available via the link below.
          </Text>

          <Button
            component="a"
            href={timetableLink[branch] || "#"}
            target="_blank"
            rel="noreferrer"
          >
            View Timetable
          </Button>

          <Badge color="blue" variant="light">
            Upload and update support will be available soon.
          </Badge>
        </Stack>
      </Paper>
    </Container>
  );
}
