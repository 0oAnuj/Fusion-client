import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { FaPhoneAlt, FaEnvelope, FaEye } from "react-icons/fa"; // Import the eye icon
import { host } from "../../../routes/globalRoutes";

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

export default function FacilitiesDescriptive({ branch }) {
  const [data, setData] = useState({
    phone_number: "",
    email: "",
    name: "",
  });

  const [facilities, setFacilities] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // First try to fetch HOD data from new endpoint
        const hodResponse = await fetch(`${host}/dep/api/hod-list/`);
        const hodResult = await hodResponse.json();

        const branchHod = hodResult.find((item) =>
          matchesBranch(item.department, branch),
        );

        if (branchHod) {
          setData({
            phone_number: branchHod.hod_phone || "NA",
            email: branchHod.hod_email || "NA",
            name: branchHod.hod_name || "NA",
          });
        } else {
          // Fallback to information API if HOD not found
          const infoResponse = await fetch(`${host}/dep/api/information/`);
          const infoResult = await infoResponse.json();

          const branchData = infoResult.find((item) =>
            matchesBranch(item.department_name || item.department, branch),
          );

          setData({
            phone_number: branchData?.phone_number || "NA",
            email: branchData?.email || "NA",
            name: branchData?.hod_name || branchData?.name || "NA",
          });
        }
      } catch (error) {
        console.error("Error fetching information data:", error);
        setData({
          phone_number: "NA",
          email: "NA",
          name: "NA",
        });
      }
    };

    const fetchFacilities = async () => {
      const token = localStorage.getItem("authToken");

      try {
        const res = await fetch(`${host}/dep/api/facilities/`, {
          headers: {
            Authorization: `Token ${token}`,
          },
        });

        if (!res.ok) {
          throw new Error(
            "Failed to fetch facilities. Unauthorized or server error.",
          );
        }

        const facilitiesData = await res.json();
        const filtered = facilitiesData.filter((f) =>
          matchesBranch(f.branch, branch),
        );
        setFacilities(filtered);
      } catch (error) {
        console.error("Error fetching facilities:", error);
      }
    };

    fetchData();
    fetchFacilities();
  }, [branch]);

  const openImageInNewTab = (imageUrl) => {
    window.open(imageUrl, "_blank"); // Opens the image in a new tab
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        width: "100%",
        padding: "20px",
      }}
    >
      {/* Contact Info Section */}
      <div
        style={{
          width: "90%",
          backgroundColor: "#fff",
          padding: "20px",
          borderRadius: "12px",
          boxShadow: "0 6px 30px rgba(0, 0, 0, 0.1)",
          marginBottom: "30px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "20px",
          overflowX: "auto",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", minWidth: "250px", flex: 1 }}>
          <p style={{ fontSize: "16px", color: "#333", fontWeight: "600", margin: 0, whiteSpace: "nowrap" }}>
            <span style={{ fontWeight: "700" }}>NAME:</span> {data.name}
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", minWidth: "200px", flex: 1 }}>
          <FaPhoneAlt
            style={{
              fontSize: "20px",
              color: "#28a745",
              marginRight: "10px",
              flexShrink: 0,
            }}
          />
          <p style={{ fontSize: "16px", color: "#333", fontWeight: "600", margin: 0, whiteSpace: "nowrap" }}>
            <span style={{ fontWeight: "700" }}>HOD NO:</span> {data.phone_number}
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", minWidth: "280px", flex: 1 }}>
          <FaEnvelope
            style={{
              fontSize: "20px",
              color: "#007bff",
              marginRight: "10px",
              flexShrink: 0,
            }}
          />
          <p style={{ fontSize: "16px", color: "#333", fontWeight: "600", margin: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            <span style={{ fontWeight: "700" }}>HOD EMAIL:</span> {data.email}
          </p>
        </div>
      </div>

      {/* Facilities Scrollable Section */}
      <div style={{ width: "100%", maxWidth: "1200px" }}>
        <h3
          style={{
            marginBottom: "24px",
            fontSize: "24px",
            color: "#333",
            fontWeight: "700",
          }}
        >
          Department Facilities
        </h3>
        <div
          style={{
            display: "flex",
            overflowX: "auto",
            gap: "24px",
            paddingBottom: "1rem",
            paddingTop: "1rem",
          }}
        >
          {facilities.map((facility) => (
            <div
              key={facility.id}
              style={{
                minWidth: "300px",
                flexShrink: 0,
                backgroundColor: "#fff",
                border: "1px solid #ddd",
                borderRadius: "12px",
                boxShadow: "0 6px 12px rgba(0, 0, 0, 0.1)",
                padding: "20px",
                transition:
                  "transform 0.3s ease-in-out, box-shadow 0.3s ease-in-out",
              }}
              // eslint-disable-next-line no-return-assign
              onMouseEnter={(e) =>
                (e.currentTarget.style.transform = "scale(1.05)")
              }
              // eslint-disable-next-line no-return-assign
              onMouseLeave={(e) =>
                (e.currentTarget.style.transform = "scale(1)")
              }
            >
              <img
                src={`${host}${facility.picture}`}
                alt={facility.name}
                style={{
                  width: "100%",
                  height: "200px",
                  objectFit: "cover",
                  borderRadius: "8px",
                  marginBottom: "16px",
                }}
              />
              {/* Eye icon button */}
              <button
                onClick={() => openImageInNewTab(`${host}${facility.picture}`)}
                style={{
                  position: "absolute",
                  top: "10px",
                  right: "10px",
                  backgroundColor: "rgba(255, 255, 255, 0.7)",
                  border: "none",
                  borderRadius: "50%",
                  padding: "8px",
                  fontSize: "18px",
                  color: "#007bff",
                  cursor: "pointer",
                }}
                title="View Image"
              >
                <FaEye />
              </button>
              <h4
                style={{
                  margin: "0 0 8px 0",
                  fontSize: "18px",
                  color: "#222",
                  fontWeight: "600",
                  lineHeight: "1.4",
                }}
              >
                {facility.name}
              </h4>
              <p style={{ margin: "0", fontSize: "14px", color: "#777" }}>
                Location: {facility.location}
              </p>
              <p style={{ margin: "4px 0 0", fontSize: "14px", color: "#777" }}>
                Quantity: {facility.amount}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

FacilitiesDescriptive.propTypes = {
  branch: PropTypes.string.isRequired,
};
