// Located at: app/(tab)/Jobs.jsx

import { useFocusEffect } from '@react-navigation/native';
import { router } from "expo-router";
import React, { useState } from "react";
import { ActivityIndicator, FlatList, SafeAreaView, StyleSheet, View } from "react-native";
import { FAB, Text, Portal, Modal } from "react-native-paper"; // Added Portal and Modal
import API_BASE_URL from "../../config/api.jsx";
import JobCard from "../components/JobCard.jsx"; // Assuming JobCard is styled well

export default function Jobs() { 
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false); // For future filter/sort modal

  // Function to fetch jobs from the backend
  const fetchJobs = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/jobs`);
      const data = await response.json();
      const sortedJobs = data.reverse();
      setJobs(sortedJobs);
    } catch (error) {
      console.error("Failed to fetch jobs:", error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      fetchJobs();
    }, [])
  );

  const handleApply = (job) => {
    console.log("Applied for", job.title);
    // Placeholder for actual application logic
  };

  const handleAddJob = () => {
    router.push("/PostJobs");
  };

  // --- Render Logic ---

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#1976D2" />
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.container}>
      <Portal>
        {/* Placeholder for future filter/sort options modal */}
        <Modal visible={modalVisible} onDismiss={() => setModalVisible(false)} contentContainerStyle={styles.modalContent}>
          <Text style={styles.modalTitle}>Job Filters (Coming Soon)</Text>
          <Text>Filter options will go here.</Text>
        </Modal>
      </Portal>

      {/* Aesthetic Header/Title Area */}
      <View style={styles.contentHeader}>
        <Text style={styles.headerTitle}>Approved Jobs ({jobs.length})</Text>
        <Text style={styles.headerSubtitle}>Discover opportunities verified by the administration.</Text>
        
        {/* You could add a filter button here */}
        {/* <Button icon="tune" mode="outlined" onPress={() => setModalVisible(true)} style={styles.filterButton}>Filter</Button> */}
      </View>

      {jobs.length === 0 ? (
        <View style={[styles.emptyContainer, styles.center]}>
          <Text style={styles.emptyText}>No approved jobs posted yet. Be the first!</Text>
        </View>
      ) : (
        <FlatList
          data={jobs}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <JobCard job={item} onApply={handleApply} />
          )}
          contentContainerStyle={styles.listContent}
        />
      )}

      {/* Floating Plus Button for posting new jobs */}
      <FAB
        icon="plus"
        style={styles.fab}
        onPress={handleAddJob}
        color="#fff"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#eef2f5" // Very light gray background
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  // --- Header Styles ---
  contentHeader: {
    backgroundColor: '#fff',
    padding: 25,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
    marginBottom: 5, // Space between header area and list
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1976D2', // Primary blue accent
    marginBottom: 4,
    marginTop:15,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  filterButton: {
    marginTop: 10,
    borderColor: '#ccc',
  },
  // --- List Styles ---
  listContent: {
    paddingHorizontal: 0,
    paddingBottom: 50, // Ensure FAB doesn't hide content
  },
  // --- Empty State Styles ---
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
  // --- FAB Styles ---
  fab: {
    position: "absolute",
    margin: 20,
    right: 0,
    bottom: 0,
    backgroundColor: "#1976D2",
    elevation: 6, // Stronger shadow for FAB
  },
  // --- Modal Styles (if used) ---
  modalContent: {
    backgroundColor: 'white', 
    padding: 20, 
    margin: 20,
    borderRadius: 10,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  }
});