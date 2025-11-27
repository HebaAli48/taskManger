import { useState, useEffect } from "react";
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Chip,
  MenuItem,
  Box,
  Avatar,
  Switch,
  FormControlLabel,
  Alert,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import BlockIcon from "@mui/icons-material/Block";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import PeopleIcon from "@mui/icons-material/People";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import SupervisorAccountIcon from "@mui/icons-material/SupervisorAccount";
import { userAPI } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Users() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    inactive: 0,
    byRole: {},
  });
  const [openDialog, setOpenDialog] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "user",
    isActive: true,
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const response = await userAPI.getUsers();
      const usersData = response.data;
      setUsers(usersData);

      // Calculate statistics
      const total = usersData.length;
      const active = usersData.filter((u) => u.isActive).length;
      const inactive = total - active;
      const byRole = usersData.reduce((acc, u) => {
        acc[u.role] = (acc[u.role] || 0) + 1;
        return acc;
      }, {});

      setStats({ total, active, inactive, byRole });
    } catch (error) {
      console.error("Failed to load users", error);
      setError("Failed to load users");
    }
  };

  const handleOpenDialog = (user = null) => {
    setError("");
    if (user) {
      setEditingUser(user);
      setFormData({
        name: user.name,
        email: user.email,
        password: "",
        role: user.role || "user",
        isActive: user.isActive,
      });
    } else {
      setEditingUser(null);
      setFormData({
        name: "",
        email: "",
        password: "",
        role: "user",
        isActive: true,
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingUser(null);
    setError("");
  };

  const handleSaveUser = async () => {
    setError("");
    setLoading(true);

    try {
      if (editingUser) {
        // Update existing user
        const updateData = { ...formData };
        if (!updateData.password) {
          delete updateData.password; // Don't update password if not provided
        }
        await userAPI.updateUser(editingUser._id, updateData);
      } else {
        // Create new user - password will be set on first login
        const createData = { ...formData };
        delete createData.password; // Remove password field
        await userAPI.createUser(createData);
      }
      handleCloseDialog();
      loadUsers();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save user");
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (userId, currentStatus) => {
    try {
      await userAPI.updateUser(userId, { isActive: !currentStatus });
      loadUsers();
    } catch (error) {
      console.error("Failed to update user status", error);
      alert("Failed to update user status");
    }
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case "admin":
        return <AdminPanelSettingsIcon />;
      case "manager":
        return <SupervisorAccountIcon />;
      default:
        return <PeopleIcon />;
    }
  };

  const getRoleColor = (role) => {
    switch (role) {
      case "admin":
        return "error";
      case "manager":
        return "warning";
      default:
        return "info";
    }
  };

  const canCreateRole = (role) => {
    if (currentUser.role === "admin") {
      return ["admin", "manager", "user"].includes(role);
    }
    if (currentUser.role === "manager") {
      return role === "user";
    }
    return false;
  };

  // Backend already filters users based on role
  // Admin sees all users, Manager sees only regular users
  const filteredUsers = users;

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 4,
        }}
      >
        <Typography variant="h4">
          {currentUser.role === "admin" ? "User Management" : "Team Management"}
        </Typography>
        <Button
          variant="contained"
          startIcon={<PersonAddIcon />}
          onClick={() => handleOpenDialog()}
        >
          {currentUser.role === "admin" ? "Create Manager/User" : "Create User"}
        </Button>
      </Box>

      {/* Statistics Dashboard */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <PeopleIcon color="primary" fontSize="large" />
                <Box>
                  <Typography color="textSecondary" variant="caption">
                    Total Users
                  </Typography>
                  <Typography variant="h3">{stats.total}</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <CheckCircleIcon color="success" fontSize="large" />
                <Box>
                  <Typography color="textSecondary" variant="caption">
                    Active Users
                  </Typography>
                  <Typography variant="h3">{stats.active}</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <BlockIcon color="error" fontSize="large" />
                <Box>
                  <Typography color="textSecondary" variant="caption">
                    Inactive Users
                  </Typography>
                  <Typography variant="h3">{stats.inactive}</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {currentUser.role === "admin" && (
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <SupervisorAccountIcon color="warning" fontSize="large" />
                  <Box>
                    <Typography color="textSecondary" variant="caption">
                      Managers
                    </Typography>
                    <Typography variant="h3">
                      {stats.byRole.manager || 0}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        )}
      </Grid>

      {/* Role Distribution (Admin only) */}
      {currentUser.role === "admin" && (
        <Paper sx={{ p: 2, mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            Users by Role
          </Typography>
          <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
            <Chip
              icon={<AdminPanelSettingsIcon />}
              label={`Admins: ${stats.byRole.admin || 0}`}
              color="error"
              variant="outlined"
            />
            <Chip
              icon={<SupervisorAccountIcon />}
              label={`Managers: ${stats.byRole.manager || 0}`}
              color="warning"
              variant="outlined"
            />
            <Chip
              icon={<PeopleIcon />}
              label={`Users: ${stats.byRole.user || 0}`}
              color="info"
              variant="outlined"
            />
          </Box>
        </Paper>
      )}

      {/* Users Table */}
      <Paper sx={{ width: "100%", overflow: "hidden" }}>
        <TableContainer sx={{ maxHeight: 600 }}>
          <Table stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell>User</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Role</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Created</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredUsers.map((user) => (
                <TableRow key={user._id} hover>
                  <TableCell>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <Avatar
                        sx={{
                          bgcolor: user.isActive ? "primary.main" : "grey.400",
                        }}
                      >
                        {user.name.charAt(0).toUpperCase()}
                      </Avatar>
                      <Box>
                        <Typography variant="body2" fontWeight="medium">
                          {user.name}
                        </Typography>
                        {user._id === currentUser._id && (
                          <Chip
                            label="You"
                            size="small"
                            color="primary"
                            sx={{ mt: 0.5 }}
                          />
                        )}
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>
                    <Chip
                      icon={getRoleIcon(user.role)}
                      label={
                        user.role.charAt(0).toUpperCase() + user.role.slice(1)
                      }
                      size="small"
                      color={getRoleColor(user.role)}
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={user.isActive ? "Active" : "Inactive"}
                      size="small"
                      color={user.isActive ? "success" : "default"}
                      icon={user.isActive ? <CheckCircleIcon /> : <BlockIcon />}
                    />
                  </TableCell>
                  <TableCell>
                    {new Date(user.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell align="center">
                    <IconButton
                      size="small"
                      color="primary"
                      onClick={() => handleOpenDialog(user)}
                      disabled={user._id === currentUser._id}
                      title="Edit User"
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton
                      size="small"
                      color={user.isActive ? "error" : "success"}
                      onClick={() =>
                        handleToggleStatus(user._id, user.isActive)
                      }
                      disabled={user._id === currentUser._id}
                      title={user.isActive ? "Disable User" : "Enable User"}
                    >
                      {user.isActive ? <BlockIcon /> : <CheckCircleIcon />}
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Create/Edit User Dialog */}
      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          {editingUser
            ? "Edit User"
            : `Create New ${
                currentUser.role === "admin" ? "Manager/User" : "User"
              }`}
        </DialogTitle>
        <DialogContent>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <TextField
            fullWidth
            label="Full Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            margin="normal"
            required
          />

          <TextField
            fullWidth
            label="Email"
            type="email"
            value={formData.email}
            onChange={(e) =>
              setFormData({ ...formData, email: e.target.value })
            }
            margin="normal"
            required
            disabled={editingUser !== null}
          />

          {editingUser && (
            <TextField
              fullWidth
              label="New Password (leave blank to keep current)"
              type="password"
              value={formData.password}
              onChange={(e) =>
                setFormData({ ...formData, password: e.target.value })
              }
              margin="normal"
              helperText="Leave blank to keep current password"
            />
          )}

          <TextField
            fullWidth
            select
            label="Role"
            value={formData.role}
            onChange={(e) => setFormData({ ...formData, role: e.target.value })}
            margin="normal"
            required
            disabled={editingUser !== null && currentUser.role !== 'admin'}
          >
            {currentUser.role === 'admin' && (
              <MenuItem value="admin">Admin</MenuItem>
            )}
            {currentUser.role === 'admin' && (
              <MenuItem value="manager">Manager</MenuItem>
            )}
            <MenuItem value="user">User</MenuItem>
          </TextField>

          {editingUser && (
            <FormControlLabel
              control={
                <Switch
                  checked={formData.isActive}
                  onChange={(e) =>
                    setFormData({ ...formData, isActive: e.target.checked })
                  }
                  color="success"
                />
              }
              label={formData.isActive ? "Active" : "Inactive"}
              sx={{ mt: 2 }}
            />
          )}

          {!editingUser && (
            <Box sx={{ mt: 2, p: 2, bgcolor: "info.light", borderRadius: 1 }}>
              <Typography variant="caption" color="info.dark">
                <strong>Note:</strong> New users will be prompted to set their
                password on first login.
                {currentUser.role === "admin" &&
                  " Managers can create tasks and manage team members. Regular users can only work on assigned tasks."}
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog} disabled={loading}>
            Cancel
          </Button>
          <Button
            onClick={handleSaveUser}
            variant="contained"
            disabled={loading}
          >
            {loading
              ? "Saving..."
              : editingUser
              ? "Update User"
              : "Create User"}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}
