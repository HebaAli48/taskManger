import { useState, useEffect } from "react";
import {
  Container,
  Typography,
  Card,
  CardContent,
  Box,
  Chip,
  TextField,
  MenuItem,
  Grid,
  Avatar,
  Pagination,
  CircularProgress,
  Paper,
  Stack,
  Divider,
  IconButton,
  Tooltip,
  useTheme,
  useMediaQuery,
} from "@mui/material";
import { adminAPI } from "../services/api";

// Icons
import PersonIcon from "@mui/icons-material/Person";
import TaskIcon from "@mui/icons-material/Assignment";
import ProjectIcon from "@mui/icons-material/Folder";
import FileIcon from "@mui/icons-material/AttachFile";
import SecurityIcon from "@mui/icons-material/Security";
import AddCircleIcon from "@mui/icons-material/AddCircle";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import UpdateIcon from "@mui/icons-material/Update";
import LoginIcon from "@mui/icons-material/Login";
import LogoutIcon from "@mui/icons-material/Logout";
import FilterListIcon from "@mui/icons-material/FilterList";
import RefreshIcon from "@mui/icons-material/Refresh";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";

export default function AuditLogs() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const isTablet = useMediaQuery(theme.breakpoints.down("md"));

  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    pages: 0,
  });
  const [filters, setFilters] = useState({
    action: "",
    entity: "",
    page: 1,
  });

  useEffect(() => {
    loadAuditLogs();
  }, [filters]);

  const loadAuditLogs = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.getAuditLogs(filters);
      setLogs(response.data.logs);
      setPagination(response.data.pagination);
    } catch (error) {
      console.error("Failed to load audit logs", error);
    } finally {
      setLoading(false);
    }
  };

  const getEntityIcon = (entity) => {
    const icons = {
      user: <PersonIcon />,
      task: <TaskIcon />,
      project: <ProjectIcon />,
      file: <FileIcon />,
      auth: <SecurityIcon />,
    };
    return icons[entity] || <TaskIcon />;
  };

  const getActionIcon = (action) => {
    if (action.includes("created")) return <AddCircleIcon fontSize="small" />;
    if (action.includes("updated")) return <EditIcon fontSize="small" />;
    if (action.includes("deleted")) return <DeleteIcon fontSize="small" />;
    if (action.includes("completed") || action.includes("checked"))
      return <CheckCircleIcon fontSize="small" />;
    if (action.includes("login")) return <LoginIcon fontSize="small" />;
    if (action.includes("logout")) return <LogoutIcon fontSize="small" />;
    return <UpdateIcon fontSize="small" />;
  };

  const getEntityColor = (entity) => {
    const colors = {
      user: "#9C27B0",
      task: "#2196F3",
      project: "#FF9800",
      file: "#4CAF50",
      auth: "#F44336",
    };
    return colors[entity] || "#757575";
  };

  const getActionColor = (action) => {
    if (action.includes("created")) return "#4CAF50";
    if (action.includes("updated")) return "#2196F3";
    if (action.includes("deleted")) return "#F44336";
    if (action.includes("completed")) return "#9C27B0";
    if (action.includes("login")) return "#00BCD4";
    return "#757575";
  };

  const formatActionText = (action) => {
    return action
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  const getActionSummary = (log) => {
    const details = log.details || {};
    const userName = log.user?.name || "Unknown User";

    // Project actions
    if (log.action === "project_created") {
      return `${userName} created project "${details.projectName}" ${
        details.managers ? `for ${details.managers}` : ""
      }`;
    }
    if (log.action === "project_updated") {
      return `${userName} updated project "${details.projectName}"`;
    }
    if (log.action === "project_deleted") {
      return `${userName} archived project "${details.projectName}" (was ${details.previousStatus})`;
    }

    // Task actions
    if (log.action === "task_created") {
      return `${userName} created task "${details.taskTitle}" for ${details.assignedToName} in project "${details.projectName}"`;
    }
    if (log.action === "task_updated") {
      return `${userName} updated task "${details.taskTitle}" in project "${details.projectName}"`;
    }
    if (log.action === "task_status_changed") {
      return `${details.assignedToName || userName} changed "${
        details.taskTitle
      }" status: ${details.statusChange}`;
    }
    if (log.action === "task_deleted") {
      return `${userName} deleted task "${details.taskTitle}" from project "${details.projectName}"`;
    }
    if (
      log.action === "checklist_item_checked" ||
      log.action === "checklist_item_unchecked"
    ) {
      return `${userName} ${
        log.action === "checklist_item_checked" ? "checked" : "unchecked"
      } "${details.checklistItem}" in "${details.taskTitle}"`;
    }

    // User actions
    if (log.action === "user_created") {
      return `${userName} created user ${details.email} as ${details.role}`;
    }

    // Auth actions
    if (log.action === "login" || log.action === "first_login") {
      return `${userName} logged in`;
    }

    return `${userName} performed ${formatActionText(log.action)}`;
  };

  const renderLogDetails = (log) => {
    const details = log.details || {};

    // Project actions
    if (log.action === "project_created") {
      return (
        <Box>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" color="text.secondary">
                <strong>What:</strong> Created project
              </Typography>
              <Typography
                variant="body2"
                color="text.primary"
                sx={{ mt: 0.5, wordBreak: "break-word" }}
              >
                {details.projectName}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" color="text.secondary">
                <strong>When:</strong>
              </Typography>
              <Typography variant="body2" color="text.primary" sx={{ mt: 0.5 }}>
                {new Date(log.createdAt).toLocaleString()}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" color="text.secondary">
                <strong>By:</strong>
              </Typography>
              <Typography variant="body2" color="text.primary" sx={{ mt: 0.5 }}>
                {log.user?.name} ({log.user?.email})
              </Typography>
            </Grid>
            {details.managers && (
              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">
                  <strong>For:</strong>
                </Typography>
                <Typography
                  variant="body2"
                  color="text.primary"
                  sx={{ mt: 0.5, wordBreak: "break-word" }}
                >
                  {details.managers}
                </Typography>
              </Grid>
            )}
            {details.description && (
              <Grid item xs={12}>
                <Typography variant="body2" color="text.secondary">
                  <strong>Description:</strong>
                </Typography>
                <Typography
                  variant="body2"
                  color="text.primary"
                  sx={{ mt: 0.5, wordBreak: "break-word" }}
                >
                  {details.description}
                </Typography>
              </Grid>
            )}
          </Grid>
        </Box>
      );
    }

    if (log.action === "project_updated") {
      return (
        <Box>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" color="text.secondary">
                <strong>What:</strong> Updated project
              </Typography>
              <Typography variant="body2" color="text.primary" sx={{ mt: 0.5 }}>
                {details.projectName}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" color="text.secondary">
                <strong>When:</strong>
              </Typography>
              <Typography variant="body2" color="text.primary" sx={{ mt: 0.5 }}>
                {new Date(log.createdAt).toLocaleString()}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" color="text.secondary">
                <strong>By:</strong>
              </Typography>
              <Typography variant="body2" color="text.primary" sx={{ mt: 0.5 }}>
                {log.user?.name} ({log.user?.email})
              </Typography>
            </Grid>
            {details.changes && Object.keys(details.changes).length > 0 && (
              <Grid item xs={12}>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mb: 1 }}
                >
                  <strong>Changes:</strong>
                </Typography>
                <Box sx={{ pl: 2, borderLeft: 3, borderColor: "primary.main" }}>
                  {Object.entries(details.changes).map(([key, value]) => (
                    <Typography
                      key={key}
                      variant="body2"
                      color="text.primary"
                      sx={{ mb: 0.5, wordBreak: "break-word" }}
                    >
                      •{" "}
                      <strong>
                        {key.charAt(0).toUpperCase() + key.slice(1)}:
                      </strong>{" "}
                      {value}
                    </Typography>
                  ))}
                </Box>
              </Grid>
            )}
          </Grid>
        </Box>
      );
    }

    if (log.action === "project_deleted") {
      return (
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="text.secondary">
              <strong>What:</strong> Archived project
            </Typography>
            <Typography variant="body2" color="text.primary" sx={{ mt: 0.5 }}>
              {details.projectName}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="text.secondary">
              <strong>When:</strong>
            </Typography>
            <Typography variant="body2" color="text.primary" sx={{ mt: 0.5 }}>
              {new Date(log.createdAt).toLocaleString()}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="text.secondary">
              <strong>By:</strong>
            </Typography>
            <Typography variant="body2" color="text.primary" sx={{ mt: 0.5 }}>
              {log.user?.name} ({log.user?.email})
            </Typography>
          </Grid>
          {details.previousStatus && (
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" color="text.secondary">
                <strong>Previous Status:</strong>
              </Typography>
              <Typography variant="body2" color="text.primary" sx={{ mt: 0.5 }}>
                {details.previousStatus}
              </Typography>
            </Grid>
          )}
          {details.managers && (
            <Grid item xs={12}>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ wordBreak: "break-word" }}
              >
                <strong>Had Managers:</strong> {details.managers}
              </Typography>
            </Grid>
          )}
        </Grid>
      );
    }

    // Task actions
    if (log.action === "task_created") {
      return (
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="text.secondary">
              <strong>What:</strong> Created task
            </Typography>
            <Typography variant="body2" color="text.primary" sx={{ mt: 0.5 }}>
              {details.taskTitle}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="text.secondary">
              <strong>When:</strong>
            </Typography>
            <Typography variant="body2" color="text.primary" sx={{ mt: 0.5 }}>
              {new Date(log.createdAt).toLocaleString()}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="text.secondary">
              <strong>By:</strong>
            </Typography>
            <Typography variant="body2" color="text.primary" sx={{ mt: 0.5 }}>
              {log.user?.name} ({log.user?.email})
            </Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="text.secondary">
              <strong>To:</strong>
            </Typography>
            <Typography variant="body2" color="text.primary" sx={{ mt: 0.5 }}>
              {details.assignedToName} ({details.assignedToRole})
            </Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="text.secondary">
              <strong>Project:</strong>
            </Typography>
            <Typography variant="body2" color="text.primary" sx={{ mt: 0.5 }}>
              {details.projectName}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="text.secondary">
              <strong>Deadline:</strong>
            </Typography>
            <Typography variant="body2" color="text.primary" sx={{ mt: 0.5 }}>
              {details.deadline}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="text.secondary">
              <strong>Priority:</strong>
            </Typography>
            <Chip
              label={details.priority}
              size="small"
              color={
                details.priority === "urgent"
                  ? "error"
                  : details.priority === "high"
                  ? "warning"
                  : "default"
              }
              sx={{ mt: 0.5 }}
            />
          </Grid>
        </Grid>
      );
    }

    if (log.action === "task_updated") {
      return (
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="text.secondary">
              <strong>What:</strong> Updated task
            </Typography>
            <Typography variant="body2" color="text.primary" sx={{ mt: 0.5 }}>
              {details.taskTitle}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="text.secondary">
              <strong>When:</strong>
            </Typography>
            <Typography variant="body2" color="text.primary" sx={{ mt: 0.5 }}>
              {new Date(log.createdAt).toLocaleString()}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="text.secondary">
              <strong>By:</strong>
            </Typography>
            <Typography variant="body2" color="text.primary" sx={{ mt: 0.5 }}>
              {log.user?.name} ({log.user?.email})
            </Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="text.secondary">
              <strong>Project:</strong>
            </Typography>
            <Typography variant="body2" color="text.primary" sx={{ mt: 0.5 }}>
              {details.projectName}
            </Typography>
          </Grid>
          {details.changes && Object.keys(details.changes).length > 0 && (
            <Grid item xs={12}>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                <strong>Changes:</strong>
              </Typography>
              <Box sx={{ pl: 2, borderLeft: 3, borderColor: "info.main" }}>
                {Object.entries(details.changes).map(([key, value]) => (
                  <Typography
                    key={key}
                    variant="body2"
                    color="text.primary"
                    sx={{ mb: 0.5, wordBreak: "break-word" }}
                  >
                    •{" "}
                    <strong>
                      {key.charAt(0).toUpperCase() + key.slice(1)}:
                    </strong>{" "}
                    {value}
                  </Typography>
                ))}
              </Box>
            </Grid>
          )}
        </Grid>
      );
    }

    if (log.action === "task_status_changed") {
      return (
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="text.secondary">
              <strong>What:</strong> Changed task status
            </Typography>
            <Typography variant="body2" color="text.primary" sx={{ mt: 0.5 }}>
              {details.taskTitle}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="text.secondary">
              <strong>When:</strong>
            </Typography>
            <Typography variant="body2" color="text.primary" sx={{ mt: 0.5 }}>
              {new Date(log.createdAt).toLocaleString()}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="text.secondary">
              <strong>By:</strong>
            </Typography>
            <Typography variant="body2" color="text.primary" sx={{ mt: 0.5 }}>
              {log.user?.name} ({log.user?.email})
            </Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="text.secondary">
              <strong>Project:</strong>
            </Typography>
            <Typography variant="body2" color="text.primary" sx={{ mt: 0.5 }}>
              {details.projectName}
            </Typography>
          </Grid>
          <Grid item xs={12}>
            <Typography variant="body2" color="text.secondary">
              <strong>Status Change:</strong>
            </Typography>
            <Typography
              variant="body2"
              color="success.main"
              sx={{ mt: 0.5, fontWeight: "bold" }}
            >
              {details.statusChange}
            </Typography>
          </Grid>
          {details.completedAt && (
            <Grid item xs={12}>
              <Chip
                icon={<CheckCircleIcon />}
                label={`Completed at ${details.completedAt}`}
                color="success"
              />
            </Grid>
          )}
        </Grid>
      );
    }

    if (
      log.action === "checklist_item_checked" ||
      log.action === "checklist_item_unchecked"
    ) {
      return (
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="text.secondary">
              <strong>What:</strong>{" "}
              {log.action === "checklist_item_checked"
                ? "Checked"
                : "Unchecked"}{" "}
              item
            </Typography>
            <Typography variant="body2" color="text.primary" sx={{ mt: 0.5 }}>
              {details.checklistItem}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="text.secondary">
              <strong>When:</strong>
            </Typography>
            <Typography variant="body2" color="text.primary" sx={{ mt: 0.5 }}>
              {new Date(log.createdAt).toLocaleString()}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="text.secondary">
              <strong>By:</strong>
            </Typography>
            <Typography variant="body2" color="text.primary" sx={{ mt: 0.5 }}>
              {log.user?.name}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="text.secondary">
              <strong>Task:</strong>
            </Typography>
            <Typography variant="body2" color="text.primary" sx={{ mt: 0.5 }}>
              {details.taskTitle}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="text.secondary">
              <strong>Project:</strong>
            </Typography>
            <Typography variant="body2" color="text.primary" sx={{ mt: 0.5 }}>
              {details.projectName}
            </Typography>
          </Grid>
          {details.progress && (
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" color="text.secondary">
                <strong>Progress:</strong>
              </Typography>
              <Chip
                label={details.progress}
                color="primary"
                size="small"
                sx={{ mt: 0.5 }}
              />
            </Grid>
          )}
        </Grid>
      );
    }

    if (log.action === "task_deleted") {
      return (
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="text.secondary">
              <strong>What:</strong> Deleted task
            </Typography>
            <Typography variant="body2" color="text.primary" sx={{ mt: 0.5 }}>
              {details.taskTitle}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="text.secondary">
              <strong>When:</strong>
            </Typography>
            <Typography variant="body2" color="text.primary" sx={{ mt: 0.5 }}>
              {new Date(log.createdAt).toLocaleString()}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="text.secondary">
              <strong>By:</strong>
            </Typography>
            <Typography variant="body2" color="text.primary" sx={{ mt: 0.5 }}>
              {log.user?.name} ({log.user?.email})
            </Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="text.secondary">
              <strong>Project:</strong>
            </Typography>
            <Typography variant="body2" color="text.primary" sx={{ mt: 0.5 }}>
              {details.projectName}
            </Typography>
          </Grid>
          <Grid item xs={12}>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ wordBreak: "break-word" }}
            >
              <strong>Was assigned to:</strong> {details.assignedToName} •{" "}
              <strong>Status:</strong> {details.status} •{" "}
              <strong>Priority:</strong> {details.priority}
            </Typography>
          </Grid>
        </Grid>
      );
    }

    // User actions
    if (log.action === "user_created") {
      return (
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="text.secondary">
              <strong>What:</strong> Created user
            </Typography>
            <Typography variant="body2" color="text.primary" sx={{ mt: 0.5 }}>
              {details.email}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="text.secondary">
              <strong>When:</strong>
            </Typography>
            <Typography variant="body2" color="text.primary" sx={{ mt: 0.5 }}>
              {new Date(log.createdAt).toLocaleString()}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="text.secondary">
              <strong>By:</strong>
            </Typography>
            <Typography variant="body2" color="text.primary" sx={{ mt: 0.5 }}>
              {log.user?.name}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="text.secondary">
              <strong>Role:</strong>
            </Typography>
            <Chip
              label={details.role}
              color="primary"
              size="small"
              sx={{ mt: 0.5 }}
            />
          </Grid>
        </Grid>
      );
    }

    // Auth actions
    if (log.action === "login" || log.action === "first_login") {
      return (
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="text.secondary">
              <strong>What:</strong>{" "}
              {log.action === "first_login" ? "First login" : "Login"}
            </Typography>
            <Typography variant="body2" color="text.primary" sx={{ mt: 0.5 }}>
              {details.email}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="text.secondary">
              <strong>When:</strong>
            </Typography>
            <Typography variant="body2" color="text.primary" sx={{ mt: 0.5 }}>
              {new Date(log.createdAt).toLocaleString()}
            </Typography>
          </Grid>
          <Grid item xs={12}>
            <Typography variant="body2" color="text.secondary">
              <strong>User:</strong>
            </Typography>
            <Typography variant="body2" color="text.primary" sx={{ mt: 0.5 }}>
              {log.user?.name}
            </Typography>
          </Grid>
        </Grid>
      );
    }

    // Default fallback
    return (
      <Typography
        variant="body2"
        color="text.secondary"
        sx={{ wordBreak: "break-word", whiteSpace: "pre-wrap" }}
      >
        {JSON.stringify(details, null, 2)}
      </Typography>
    );
  };

  const handlePageChange = (event, value) => {
    setFilters({ ...filters, page: value });
  };

  const handleRefresh = () => {
    loadAuditLogs();
  };

  return (
    <Container
      maxWidth="xl"
      sx={{
        mt: { xs: 2, sm: 4 },
        mb: { xs: 2, sm: 4 },
        px: { xs: 1, sm: 2, md: 3 },
        overflowX: "hidden",
      }}
    >
      {/* Header */}
      <Box sx={{ mb: { xs: 2, sm: 4 } }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 2,
            flexDirection: isMobile ? "column" : "row",
            gap: 2,
          }}
        >
          <Box sx={{ textAlign: isMobile ? "center" : "left", width: "100%" }}>
            <Typography
              variant={isMobile ? "h5" : "h4"}
              sx={{ fontWeight: "bold", mb: 1 }}
            >
              📊 Audit Logs
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ fontSize: { xs: "0.75rem", sm: "0.875rem" } }}
            >
              Complete activity history • What • When • Who • To Whom
            </Typography>
          </Box>
          <Tooltip title="Refresh">
            <IconButton
              onClick={handleRefresh}
              color="primary"
              size={isMobile ? "medium" : "large"}
            >
              <RefreshIcon />
            </IconButton>
          </Tooltip>
        </Box>

        {/* Filters */}
        <Paper
          elevation={3}
          sx={{
            p: { xs: 1.5, sm: 2, md: 3 },
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            color: "white",
            borderRadius: { xs: 2, sm: 3 },
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: { xs: 1, sm: 2 },
              mb: 2,
            }}
          >
            <FilterListIcon sx={{ fontSize: { xs: "1.2rem", sm: "1.5rem" } }} />
            <Typography
              variant={isMobile ? "subtitle1" : "h6"}
              sx={{ color: "white" }}
            >
              Filter Logs
            </Typography>
          </Box>
          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              gap: 2,
              width: "100%"
            }}
          >
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <TextField
                fullWidth
                select
                label="Entity Type"
                value={filters.entity}
                onChange={(e) =>
                  setFilters({ ...filters, entity: e.target.value, page: 1 })
                }
                size="small"
                sx={{
                  bgcolor: "white",
                  borderRadius: 1,
                  "& .MuiInputBase-input": {
                    fontSize: { xs: "0.875rem", sm: "1rem" },
                  },
                }}
                SelectProps={{
                  MenuProps: {
                    PaperProps: {
                      style: {
                        maxHeight: 300,
                      },
                    },
                  },
                }}
              >
                <MenuItem value="">All Entities</MenuItem>
                <MenuItem value="project">🗂️ Projects</MenuItem>
                <MenuItem value="task">✅ Tasks</MenuItem>
                <MenuItem value="user">👥 Users</MenuItem>
                <MenuItem value="auth">🔐 Authentication</MenuItem>
                <MenuItem value="file">📎 Files</MenuItem>
              </TextField>
            </Box>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <TextField
                fullWidth
                select
                label="Action Type"
                value={filters.action}
                onChange={(e) =>
                  setFilters({ ...filters, action: e.target.value, page: 1 })
                }
                size="small"
                sx={{
                  bgcolor: "white",
                  borderRadius: 1,
                  "& .MuiInputBase-input": {
                    fontSize: { xs: "0.875rem", sm: "1rem" },
                  },
                }}
                SelectProps={{
                  MenuProps: {
                    PaperProps: {
                      style: {
                        maxHeight: 300,
                      },
                    },
                  },
                }}
              >
                <MenuItem value="">All Actions</MenuItem>
                <MenuItem value="project_created">➕ Project Created</MenuItem>
                <MenuItem value="project_updated">✏️ Project Updated</MenuItem>
                <MenuItem value="project_deleted">🗑️ Project Deleted</MenuItem>
                <MenuItem value="task_created">➕ Task Created</MenuItem>
                <MenuItem value="task_updated">✏️ Task Updated</MenuItem>
                <MenuItem value="task_deleted">🗑️ Task Deleted</MenuItem>
                <MenuItem value="task_status_changed">
                  🔄 Task Status Changed
                </MenuItem>
                <MenuItem value="user_created">👤 User Created</MenuItem>
                <MenuItem value="login">🔓 Login</MenuItem>
              </TextField>
            </Box>
          </Box>
        </Paper>
      </Box>

      {/* Logs List */}
      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
          <CircularProgress size={60} />
        </Box>
      ) : logs.length === 0 ? (
        <Paper
          elevation={2}
          sx={{
            p: { xs: 3, sm: 4, md: 8 },
            textAlign: "center",
            borderRadius: { xs: 2, sm: 3 },
          }}
        >
          <Typography
            variant={isMobile ? "subtitle1" : "h6"}
            color="text.secondary"
          >
            📭 No audit logs found
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ mt: 1, fontSize: { xs: "0.8rem", sm: "0.875rem" } }}
          >
            Try adjusting your filters or check back later
          </Typography>
        </Paper>
      ) : (
        <Stack spacing={{ xs: 1.5, sm: 2 }}>
          {logs.map((log) => (
            <Card
              key={log._id}
              elevation={3}
              sx={{
                overflow: "visible",
                position: "relative",
                borderRadius: { xs: 2, sm: 3 },
                borderLeft: { xs: 4, sm: 6 },
                borderColor: getEntityColor(log.entity),
                transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                "&:hover": {
                  boxShadow: { xs: 4, sm: 8 },
                  transform: isMobile ? "none" : "translateY(-4px) scale(1.01)",
                },
              }}
            >
              <CardContent sx={{ p: { xs: 1.5, sm: 2, md: 3 } }}>
                <Box
                  sx={{
                    display: "flex",
                    gap: isMobile ? 1 : 2,
                    flexDirection: isMobile ? "column" : "row",
                  }}
                >
                  {/* Entity Icon with Color */}
                  {!isMobile && (
                    <Avatar
                      sx={{
                        bgcolor: getEntityColor(log.entity),
                        width: 64,
                        height: 64,
                        flexShrink: 0,
                        boxShadow: 3,
                      }}
                    >
                      {getEntityIcon(log.entity)}
                    </Avatar>
                  )}

                  {/* Log Content */}
                  <Box sx={{ flexGrow: 1, minWidth: 0, width: "100%" }}>
                    {/* Header */}
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        mb: 2,
                        flexWrap: "wrap",
                        gap: 1,
                      }}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          gap: 1,
                          flexWrap: "wrap",
                          alignItems: "center",
                        }}
                      >
                        {isMobile && (
                          <Avatar
                            sx={{
                              bgcolor: getEntityColor(log.entity),
                              width: 40,
                              height: 40,
                            }}
                          >
                            {getEntityIcon(log.entity)}
                          </Avatar>
                        )}
                        <Chip
                          icon={getActionIcon(log.action)}
                          label={formatActionText(log.action)}
                          size="small"
                          sx={{
                            bgcolor: getActionColor(log.action),
                            color: "white",
                            fontWeight: "bold",
                            fontSize: isMobile ? "0.7rem" : "0.8rem",
                          }}
                        />
                        <Chip
                          label={log.entity}
                          size="small"
                          variant="outlined"
                          sx={{
                            borderColor: getEntityColor(log.entity),
                            color: getEntityColor(log.entity),
                            fontWeight: "bold",
                          }}
                        />
                      </Box>
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
                      >
                        <AccessTimeIcon fontSize="small" color="action" />
                        <Typography variant="caption" color="text.secondary">
                          {new Date(log.createdAt).toLocaleDateString()}
                        </Typography>
                      </Box>
                    </Box>

                    {/* Summary */}
                    <Typography
                      variant="body1"
                      sx={{
                        mb: 2,
                        fontWeight: 500,
                        color: "text.primary",
                        fontSize: isMobile ? "0.9rem" : "1rem",
                        wordBreak: "break-word",
                        overflowWrap: "break-word",
                      }}
                    >
                      {getActionSummary(log)}
                    </Typography>

                    <Divider sx={{ my: 2 }} />

                    {/* Details */}
                    <Box
                      sx={{
                        bgcolor: "rgba(0,0,0,0.02)",
                        p: isMobile ? 1.5 : 2,
                        borderRadius: 2,
                        border: "1px solid",
                        borderColor: "divider",
                      }}
                    >
                      {renderLogDetails(log)}
                    </Box>

                    {/* IP and User Agent */}
                    {(log.ipAddress || log.userAgent) && (
                      <Box
                        sx={{
                          mt: 2,
                          pt: 2,
                          borderTop: 1,
                          borderColor: "divider",
                        }}
                      >
                        <Grid container spacing={1}>
                          {log.ipAddress && (
                            <Grid item xs={12} sm={6}>
                              <Typography
                                variant="caption"
                                color="text.secondary"
                              >
                                <strong>IP Address:</strong> {log.ipAddress}
                              </Typography>
                            </Grid>
                          )}
                          {log.userAgent && !isMobile && (
                            <Grid item xs={12} sm={6}>
                              <Typography
                                variant="caption"
                                color="text.secondary"
                                sx={{
                                  overflow: "hidden",
                                  textOverflow: "ellipsis",
                                  whiteSpace: "nowrap",
                                  display: "block",
                                }}
                              >
                                {/* <strong>Browser:</strong> {log.userAgent} */}
                              </Typography>
                            </Grid>
                          )}
                        </Grid>
                      </Box>
                    )}
                  </Box>
                </Box>
              </CardContent>
            </Card>
          ))}
        </Stack>
      )}

      {/* Pagination */}
      {!loading && logs.length > 0 && (
        <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
          <Pagination
            count={pagination.pages}
            page={pagination.page}
            onChange={handlePageChange}
            color="primary"
            size={isMobile ? "small" : "large"}
            showFirstButton={!isMobile}
            showLastButton={!isMobile}
            siblingCount={isMobile ? 0 : 1}
          />
        </Box>
      )}
    </Container>
  );
}
