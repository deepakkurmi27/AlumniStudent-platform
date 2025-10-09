// Located at: app/(tab)/Guidance.jsx

import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "@react-navigation/native";
import { router } from "expo-router";
import React, { useState } from "react";
import { ActivityIndicator, Alert, FlatList, SafeAreaView, StyleSheet, Text, View } from "react-native";
import { FAB } from "react-native-paper";
import API_BASE_URL from "../../config/api";
import GuidanceCard from "../components/GuidanceCard";

const ROLL_NUMBER_KEY = "userRollNumber"; 

export default function Guidance() {
  const [guidancePosts, setGuidancePosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState("");
  // ⭐ NEW STATE: Store the roll number for deletion auth
  const [currentUserRollNumber, setCurrentUserRollNumber] = useState(""); 

  // Fetch all guidance posts (omitted for brevity)
  const fetchGuidance = async () => {
    // ... (fetch logic remains the same)
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/guidance`);
      const data = await response.json();
      setGuidancePosts(data.reverse()); 
    } catch (error) {
      console.error("Failed to fetch guidance:", error);
    } finally {
      setLoading(false);
    }
  };

  // Load user and fetch posts whenever screen is focused
  useFocusEffect(
    React.useCallback(() => {
      const loadUserAndFetch = async () => {
        const storedUserJson = await AsyncStorage.getItem("user");
        const rollNumber = await AsyncStorage.getItem(ROLL_NUMBER_KEY); // Or extract from storedUserJson
        
        if (storedUserJson) {
            const storedUser = JSON.parse(storedUserJson);
            setCurrentUser(storedUser.name);
            // ⭐ CRITICAL: Set the Roll Number state
            setCurrentUserRollNumber(storedUser.rollnumber || rollNumber);
        }
        await fetchGuidance();
      };
      loadUserAndFetch();
    }, [])
  );

  // ⭐ CRITICAL MODIFICATION: Use Roll Number in the DELETE request header
  const handleDelete = async (id) => {
      if (!currentUserRollNumber) {
          Alert.alert("Authentication Error", "Cannot delete. User ID missing.");
          return;
      }
      
      try {
          const response = await fetch(`${API_BASE_URL}/guidance/${id}`, {
              method: "DELETE",
              // ⭐ FIX: Send Roll Number for authorization check
              headers: { "X-Rollnumber": currentUserRollNumber },
          });

          if (response.ok) {
              Alert.alert("Success", "Guidance deleted successfully.");
              fetchGuidance();
          } else if (response.status === 403) {
              Alert.alert("Forbidden", "You can only delete your own posts.");
          } else {
              Alert.alert("Error", "Failed to delete post.");
          }
      } catch (error) {
          console.error(error);
          Alert.alert("Error", "Network error occurred.");
      }
  };

  const handleAddGuidance = () => {
    router.push("/PostGuidance"); // Open form
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#4CAF50" />
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.container}>
        
        <View style={styles.contentHeader}>
            <Text style={styles.headerTitle}>Approved Guidance ({guidancePosts.length})</Text>
            <Text style={styles.headerSubtitle}>Verified advice and mentorship from the Administrator.</Text>
        </View>

        {guidancePosts.length === 0 ? (
            <View style={[styles.emptyContainer, styles.center]}>
                <Text style={styles.emptyText}>No approved guidance posted yet.</Text>
            </View>
        ) : (
            <FlatList
                data={guidancePosts}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => (
                    // GuidanceCard still receives currentUser name for visual check (isOwner)
                    <GuidanceCard guidance={item} currentUser={currentUser} onDelete={handleDelete} />
                )}
                contentContainerStyle={styles.listContent}
            />
        )}

      <FAB 
        icon="plus" 
        style={styles.fab} 
        onPress={handleAddGuidance} 
        color="#fff" 
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: "#eef2f5" 
  },
  center: { 
    justifyContent: "center", 
    alignItems: "center" 
  },
  contentHeader: {
    backgroundColor: '#fff',
    padding: 25,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
    marginBottom: 5,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#4CAF50',
    marginBottom: 4,
    marginTop: 15,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  listContent: {
    paddingHorizontal: 0,
    paddingBottom: 80, 
  },
  emptyContainer: {
    flex: 1,
    padding: 20,
  },
  emptyText: {
    fontSize: 16,
    color: '#888',
    textAlign: 'center',
    marginTop: 50,
  },
  fab: {
    position: "absolute",
    margin: 20,
    right: 0,
    bottom: 0,
    backgroundColor: "#4CAF50",
    elevation: 6,
  },
});