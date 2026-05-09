import {
  Button,
  Card,
  Collapse,
  Text,
  Title,
  Grid,
  Group,
} from "@mantine/core"; // Use Mantine components
import { CaretDown, CaretUp } from "@phosphor-icons/react"; // Importing the new icons
import React, { useState, Suspense, lazy } from "react";
import PropTypes from "prop-types";
import { host } from "../../../routes/globalRoutes/index.jsx";

// Lazy load the SpecialTable component
const SpecialTable = lazy(() => import("./SpecialTable"));

const columns = [
  { accessorKey: "id", header: "ID" },
  { accessorKey: "name", header: "Name" },
  { accessorKey: "department", header: "Department" },
  { accessorKey: "year", header: "Year" },
];

function Alumnicat({ branch }) {
  const [openCategory, setOpenCategory] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [alumniData, setAlumniData] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchAlumniData = (category) => {
    setSelectedCategory(category);
    setLoading(true);
    setAlumniData([]);

    const fetchUrl = `${host}/dep/api/alumni-data/${category}/${branch}/`;
    fetch(fetchUrl, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Token ${localStorage.getItem("authToken")}`,
      },
    })
      .then((res) =>
        res.ok ? res.json() : Promise.reject(new Error("Network error")),
      )
      .then((data) => {
        setAlumniData(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching alumni data:", error);
        setAlumniData([]);
        setLoading(false);
      });
  };

  const toggleCategory = (category) => {
    setOpenCategory(openCategory === category ? null : category);
  };

  const renderStudentTable = () => {
    return (
      <Suspense fallback={<Text>Loading table...</Text>}>
        <div
          style={{
            overflowX: "auto", // Enable horizontal scrolling
            width: "100%", // Ensure the container takes the full width
            marginTop: "10px", // Add some spacing
          }}
        >
          <SpecialTable
            title="Alumni"
            columns={columns}
            data={alumniData}
            rowOptions={["10", "20", "30"]}
          />
        </div>
      </Suspense>
    );
  };

  return (
    <div style={{ margin: "20px" }}>
      <Title order={4} style={{ marginBottom: "20px" }}>
        Alumni Student Categories
      </Title>
      <Grid gutter="sm">
        {["phd", "mtech", "btech"].map((cat) => (
          <Grid.Col key={cat} span={4}>
            <Card
              onClick={() => toggleCategory(cat)}
              style={{ margin: "10px" }}
            >
              <Group position="apart" style={{ cursor: "pointer" }}>
                <Text weight={600}>{cat.toUpperCase()} Students</Text>
                {openCategory === cat ? (
                  <CaretUp size={18} />
                ) : (
                  <CaretDown size={18} />
                )}
              </Group>
              <Collapse in={openCategory === cat}>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    marginTop: "10px",
                    padding: "0 16px",
                  }}
                >
                  <Button
                    variant="outline"
                    color="blue"
                    onClick={() => fetchAlumniData(cat)}
                    style={{ marginBottom: "5px" }}
                  >
                    {cat.toUpperCase()} Students
                  </Button>
                </div>
              </Collapse>
            </Card>
          </Grid.Col>
        ))}
      </Grid>

      <div style={{ marginTop: "20px" }}>
        {loading && <Text>Loading data...</Text>}
        {!loading && selectedCategory && alumniData.length === 0 && (
          <Text c="dimmed">
            No alumni data available for {selectedCategory.toUpperCase()} in {branch}.
          </Text>
        )}
        {!loading && selectedCategory && alumniData.length > 0 && renderStudentTable()}
      </div>
    </div>
  );
}

Alumnicat.propTypes = {
  branch: PropTypes.string.isRequired,
};

export default Alumnicat;
