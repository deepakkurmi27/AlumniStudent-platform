// 📍 Located at: app/ViewProfile.jsx
import React, { useState } from "react";
import { 
  View, Text, StyleSheet, SafeAreaView, ScrollView, 
  ActivityIndicator, Alert, TouchableOpacity 
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { Stack, router, useLocalSearchParams } from "expo-router";
import { Card, Title, Paragraph, Avatar, Divider } from "react-native-paper";
import { Ionicons } from "@expo/vector-icons";
import API_BASE_URL from "../config/api";

// --- Initial Placeholder User ---
const INITIAL_USER_STATE = {
  name: "Loading...",
  rollnumber: "",
  branch: "",
  graduationYear: "",
};

// --- Helper: Determine User Role (Student / Alumni) ---
const getRoleStatus = (graduationYear) => {
  const currentYear = new Date().getFullYear();
  const gradYear = parseInt(graduationYear, 10);
  if (!gradYear) return "Student";
  return currentYear > gradYear ? "Alumni" : "Student";
};

const ViewProfile = () => {
  const params = useLocalSearchParams();
  const targetRollNumber = params.rollnumber || params.externalRollNumber;

  const [user, setUser] = useState(INITIAL_USER_STATE);
  const [loading, setLoading] = useState(true);

  const userStatus = getRoleStatus(user.graduationYear);
  const displayBranch = user.branch ? user.branch.toUpperCase() : "N/A";

  // --- Fetch User Profile ---
  const fetchTargetUser = async () => {
    setLoading(true);
    if (!targetRollNumber) {
      Alert.alert("Error", "User ID not found in navigation parameters.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/profile`, {
        headers: { "X-Rollnumber": targetRollNumber },
      });

      if (response.status === 404) {
        Alert.alert("Error", "Profile not found in the database.");
        setUser(INITIAL_USER_STATE);
        return;
      }
      if (!response.ok) throw new Error(`Failed to fetch: ${response.status}`);

      const data = await response.json();
      setUser(data);
    } catch (error) {
      console.error("Failed to fetch user profile:", error);
      Alert.alert("Network Error", "Could not load profile data.");
    } finally {
      setLoading(false);
    }
  };

  // --- Refetch on Screen Focus ---
  useFocusEffect(
    React.useCallback(() => {
      fetchTargetUser();
    }, [targetRollNumber])
  );

  // --- Header Section ---
  const UserHeader = () => (
    <View style={styles.headerCard}>
      <View style={styles.headerContent}>
        <Avatar.Text
          size={80}
          label={user.name ? user.name.charAt(0) : "?"}
          style={[
            styles.profileAvatar,
            { backgroundColor: userStatus === "Alumni" ? "#FF9800" : "#4CAF50" },
          ]}
        />
        <Title style={styles.profileTitle}>{user.name || "User Profile"}</Title>
        <Paragraph style={styles.profileStatus}>{userStatus} </Paragraph>
      </View>
    </View>
  );

  // --- Profile Detail View ---
  const ViewMode = () => (
    <View style={styles.detailsContainer}>
      <ProfileDetail label="Email" value={user.email} />
      <ProfileDetail label="Roll Number" value={user.rollnumber} />
      <ProfileDetail label="Branch" value={displayBranch} />
      <ProfileDetail label="Graduation Year" value={user.graduationYear} />
    </View>
  );

  // --- Loading State ---
  if (loading) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#1976D2" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Hide default header */}
      <Stack.Screen options={{ headerShown: false }} />

      {/* Custom Header Bar */}
      <View style={styles.customHeader}>
        <TouchableOpacity onPress={() => router.back()} style={styles.closeButton}>
          <Ionicons name="close" size={28} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.customHeaderTitle}>User Profile</Text>
        <View style={{ width: 28 }} />
      </View>

      {/* Main Scroll Content */}
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <UserHeader />
        <Card style={styles.detailCard}>
          <Card.Content>
            <ViewMode />
          </Card.Content>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
};

// --- Reusable Component for Profile Details ---
const ProfileDetail = ({ label, value }) => (
  <>
    <Text style={styles.detailLabel}>{label}</Text>
    <Text style={styles.detailValue}>{value || "N/A"}</Text>
    <Divider style={styles.divider} />
  </>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  center: {
    justifyContent: "center",
    alignItems: "center",
  },
  scrollContent: {
    paddingBottom: 40,
  },

  // --- Custom Header ---
  customHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 15,
    paddingTop: 60,
    paddingBottom: 15,
    backgroundColor: "#1976D2",
    zIndex: 10,
  },
  customHeaderTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#fff",
    position: "absolute",
    width: "100%",
    textAlign: "center",
    top: 60,
  },
  closeButton: {
    zIndex: 11,
  },

  // --- Profile Header Section ---
  headerCard: {
    backgroundColor: "#1976D2",
    paddingBottom: 40,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    marginBottom: 20,
    marginTop: -60,
  },
  headerContent: {
    alignItems: "center",
    paddingVertical: 20,
    paddingTop: 60,
  },
  profileAvatar: {
    marginBottom: 10,
    borderWidth: 3,
    borderColor: "#fff",
  },
  profileTitle: {
    fontSize: 26,
    fontWeight: "900",
    color: "#fff",
    marginTop: 5,
  },
  profileStatus: {
    fontSize: 16,
    color: "#E0E0E0",
  },

  // --- Profile Details ---
  detailCard: {
    marginHorizontal: 15,
    borderRadius: 10,
    marginTop: -30,
    elevation: 3,
    backgroundColor: "#fff",
  },
  detailsContainer: {
    paddingHorizontal: 5,
    paddingVertical: 10,
  },
  detailLabel: {
    fontSize: 12,
    color: "#777",
    marginTop: 10,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    paddingVertical: 4,
  },
  divider: {
    marginVertical: 10,
  },
});

export default ViewProfile;
