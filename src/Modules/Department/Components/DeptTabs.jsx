import React, { useState, Suspense, lazy, useRef, useEffect } from "react";
import { Button, Flex, Tabs, Text, Box, Paper, Group } from "@mantine/core";
import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import { useSelector } from "react-redux";
import PropTypes from "prop-types";

// Lazy load components
const AboutUs = lazy(() => import("./AboutUs"));
const Facilities = lazy(() => import("./Facilities"));
const Faculty = lazy(() => import("./Faculty"));
const Studentcat = lazy(() => import("./Studentcat"));
const Announcements = lazy(() => import("./Announcements"));
const Alumnicat = lazy(() => import("./Alumnicat"));
const MakeAnnouncement = lazy(() => import("./MakeAnnouncement"));
const ManageAnnouncements = lazy(() => import("./ManageAnnouncements"));
const RequestStockItem = lazy(() => import("./RequestStockItem"));
const ApproveRejectStockRequest = lazy(() => import("./ApproveRejectStockRequest"));
const AllocateIssueStock = lazy(() => import("./AllocateIssueStock"));
const FeedbackForm = lazy(() => import("./FeedbackForm"));
const ViewFeedback = lazy(() => import("./ViewFeedback"));
const ManageTimetable = lazy(() => import("./ManageTimetable"));
const UserProfileDepartmentDetails = lazy(() => import("./UserProfileDepartmentDetails"));
const SendSystemNotifications = lazy(() => import("./SendSystemNotifications"));
const ApproveOfficialDepartmentChanges = lazy(() => import("./ApproveOfficialDepartmentChanges"));
const OfficialChangeHistory = lazy(() => import("./OfficialChangeHistory"));

function DeptTabs({ branch }) {
  const [activeTab, setActiveTab] = useState("0");
  const tabsContainerRef = useRef(null);

  const role = useSelector((state) => state.user.role);
  const roleKey = (role || "").toLowerCase();
  const isStudentRole = roleKey === "student" || roleKey.includes("student");
  const isFacultyRole = roleKey === "faculty" || roleKey.includes("faculty");
  const isHodRole = roleKey === "hod" || roleKey.includes("hod");
  const isDeptAdminRole =
    roleKey === "dept_admin" ||
    roleKey === "deptadmin" ||
    roleKey.includes("dept_admin") ||
    roleKey.includes("deptadmin");

  const isFeedbackAvailable = [
    "HOD (CSE)",
    "deptadmin_cse",
    "HOD (SM)",
    "deptadmin_sm",
    "HOD (ECE)",
    "deptadmin_ece",
    "HOD (ME)",
    "deptadmin_me",
    "HOD (Design)",
    "deptadmin_design",
    "HOD (Liberal Arts)",
    "deptadmin_liberalarts",
    "HOD (NS)",
    "deptadmin_ns",
  ].includes(role) || roleKey === "hod" || roleKey === "dept_admin";

  const tabItems = [
    { value: "0", title: "About Us", content: <AboutUs branch={branch} /> },
    {
      value: "1",
      title: "User Profile & Department Details",
      content: <UserProfileDepartmentDetails branch={branch} />,
    },
    { value: "2", title: "Faculties", content: <Faculty branch={branch} /> },
    { value: "3", title: "Students", content: <Studentcat branch={branch} /> },
    {
      value: "4",
      title: "View Announcements",
      content: <Announcements branch={branch} />,
    },
    {
      value: "5",
      title: "Create Announcement",
      content: <MakeAnnouncement />,
    },
    {
      value: "6",
      title: "Remove Announcement",
      content: <ManageAnnouncements branch={branch} />,
    },
    { value: "7", title: "Alumni", content: <Alumnicat branch={branch} /> },
    {
      value: "8",
      title: "View Department Resources",
      content: <Facilities branch={branch} />,
    },
    {
      value: "9",
      title: "Manage Timetable",
      content: <ManageTimetable branch={branch} />,
    },
    {
      value: "10",
      title: "Request Stock Item",
      content: <RequestStockItem />,
    },
    {
      value: "11",
      title: "Approve/Reject Stock",
      content: <ApproveRejectStockRequest />,
    },
    {
      value: "12",
      title: "Allocate/Issue Stock",
      content: <AllocateIssueStock />,
    },
    {
      value: "13",
      title: "Submit Feedback",
      content: <FeedbackForm />,
    },
  ];

  if (isFeedbackAvailable) {
    tabItems.push(
      {
        value: "14",
        title: "Review & Resolve Feedback",
        content: <ViewFeedback branch={branch} />,
      },
      {
        value: "15",
        title: "Send System Notifications",
        content: <SendSystemNotifications />,
      },
      {
        value: "17",
        title: "Official Change History",
        content: <OfficialChangeHistory />,
      },
    );

    if (isHodRole) {
      tabItems.push({
        value: "16",
        title: "Approve Official Department Changes",
        content: <ApproveOfficialDepartmentChanges branch={branch} />,
      });
    }
  }

  const studentAllowedTabs = new Set([
    "About Us",
    "View Announcements",
    "View Department Resources",
    "Faculties",
    "Students",
    "Alumni",
    "Submit Feedback",
  ]);

  const facultyAllowedTabs = new Set([
    "About Us",
    "View Announcements",
    "Create Announcement",
    "View Department Resources",
    "Faculties",
    "Students",
    "Alumni",
    "Request Stock Item",
    "Submit Feedback",
  ]);

  const deptAdminAllowedTabs = new Set([
    "About Us",
    "User Profile & Department Details",
    "Faculties",
    "Students",
    "View Announcements",
    "Create Announcement",
    "Alumni",
    "View Department Resources",
    "Manage Timetable",
    "Allocate/Issue Stock",
    "Review & Resolve Feedback",
    "Send System Notifications",
    "Official Change History",
  ]);

  const hodAllowedTabs = new Set([
    "About Us",
    "User Profile & Department Details",
    "Faculties",
    "Students",
    "View Announcements",
    "Create Announcement",
    "Remove Announcement",
    "Alumni",
    "View Department Resources",
    "Approve/Reject Stock",
    "Review & Resolve Feedback",
    "Send System Notifications",
    "Official Change History",
    "Approve Official Department Changes",
  ]);

  const visibleTabItems = isStudentRole
    ? tabItems.filter((item) => studentAllowedTabs.has(item.title))
    : isFacultyRole
      ? tabItems.filter((item) => facultyAllowedTabs.has(item.title))
      : isHodRole
        ? tabItems.filter((item) => hodAllowedTabs.has(item.title))
      : isDeptAdminRole
        ? tabItems.filter((item) => deptAdminAllowedTabs.has(item.title))
      : tabItems;

  useEffect(() => {
    if (!visibleTabItems.some((item) => item.value === activeTab)) {
      setActiveTab(visibleTabItems[0]?.value || "0");
    }
  }, [activeTab, visibleTabItems]);

  const handleTabChange = (direction) => {
    const currentIndex = visibleTabItems.findIndex((item) => item.value === activeTab);
    if (currentIndex === -1) {
      setActiveTab(visibleTabItems[0].value);
      return;
    }

    const newIndex =
      direction === "next"
        ? Math.min(currentIndex + 1, visibleTabItems.length - 1)
        : Math.max(currentIndex - 1, 0);

    const nextValue = visibleTabItems[newIndex].value;
    setActiveTab(nextValue);

    if (tabsContainerRef.current) {
      tabsContainerRef.current.scrollBy({
        left: direction === "next" ? 220 : -220,
        behavior: "smooth",
      });
    }
  };

  useEffect(() => {
    if (!tabsContainerRef.current) return;

    const activeTabButton = tabsContainerRef.current.querySelector(
      `[data-tabvalue=\"${activeTab}\"]`,
    );

    if (activeTabButton?.scrollIntoView) {
      activeTabButton.scrollIntoView({
        behavior: "smooth",
        inline: "center",
        block: "nearest",
      });
    }
  }, [activeTab]);

  const renderTabContent = () => {
    return visibleTabItems.find((item) => item.value === activeTab)?.content || null;
  };

  return (
    <Box>
      <Group gap={8} mb="sm">
        <Text fw={600}>Department</Text>
        <Text c="dimmed">&gt;</Text>
        <Text fw={600} c="dark.6">
          {branch} Module
        </Text>
      </Group>

      <Flex align="center" gap="xs" wrap="nowrap" mb="md">
        <Button
          onClick={() => handleTabChange("prev")}
          variant="outline"
          radius="xl"
          size="sm"
          style={{ minWidth: 36, padding: 0 }}
        >
          <CaretLeft size={18} />
        </Button>

        <Box
          ref={tabsContainerRef}
          style={{
            display: "flex",
            flexWrap: "nowrap",
            overflowX: "auto",
            WebkitOverflowScrolling: "touch",
            width: "100%",
            paddingBottom: 2,
            scrollbarWidth: "none",
          }}
        >
          <Tabs
            value={activeTab}
            onChange={setActiveTab}
            color="blue"
            keepMounted={false}
            style={{ whiteSpace: "nowrap", width: "100%" }}
          >
            <Tabs.List style={{ display: "flex", width: "max-content", borderBottom: "1px solid #d8dde6" }}>
              {visibleTabItems.map((item) => (
                <Tabs.Tab
                  value={item.value}
                  key={item.value}
                  data-tabvalue={item.value}
                  style={{
                    minWidth: 170,
                    whiteSpace: "nowrap",
                    fontWeight: 500,
                    textTransform: "none",
                    borderRadius: "6px 6px 0 0",
                    borderBottom: activeTab === item.value ? "2px solid #228be6" : "2px solid transparent",
                    backgroundColor: activeTab === item.value ? "#dbeaf6" : "transparent",
                    color: activeTab === item.value ? "#228be6" : "#1f2937",
                  }}
                >
                  {item.title}
                </Tabs.Tab>
              ))}
            </Tabs.List>
          </Tabs>
        </Box>

        <Button
          onClick={() => handleTabChange("next")}
          variant="outline"
          radius="xl"
          size="sm"
          style={{ minWidth: 36, padding: 0 }}
        >
          <CaretRight size={18} />
        </Button>
      </Flex>

      <Paper withBorder shadow="sm" radius="md" p="md" w="100%" style={{ background: "#fbfcfe" }}>
        <Suspense fallback={<Text c="dimmed">Loading content...</Text>}>
          {renderTabContent()}
        </Suspense>
      </Paper>
    </Box>
  );
}

DeptTabs.propTypes = {
  branch: PropTypes.string.isRequired,
};

export default DeptTabs;
