// Located at: app/(tab)/Jobs.jsx

import { useFocusEffect } from '@react-navigation/native';
import { router } from "expo-router";
import React, { useState } from "react";
import { ActivityIndicator, FlatList, SafeAreaView, StyleSheet, View } from "react-native";
import { FAB, Text, Portal, Modal } from "react-native-paper";
import AsyncStorage from "@react-native-async-storage/async-storage"; // --- NEW ---
import API_BASE_URL from "../../config/api.jsx";
import JobCard from "../components/JobCard.jsx";

// --- NEW: Helper function to determine user status ---
const getRoleStatus = (graduationYear) => {
    const currentYear = new Date().getFullYear();
    if (!graduationYear) return 'Student'; // Safety check
    const gradYear = parseInt(graduationYear, 10);
    
    // If grad year is in the past or is this year, they are Alumni
    if (currentYear >= gradYear) { 
        return 'Alumni';
    } else {
        return 'Student';
    }
};

export default function Jobs() { 
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modalVisible, setModalVisible] = useState(false);
    const [userRole, setUserRole] = useState(null); // --- NEW: State for user role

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

    // --- NEW: Function to fetch the current user's role ---
    const fetchCurrentUserRole = async () => {
        try {
            const rollNumber = await AsyncStorage.getItem("userRollNumber");
            if (!rollNumber) {
                setUserRole('Student'); // Default to non-privileged role if not logged in
                return;
            }
            
            // Fetch the user's profile to check their graduation year
            const response = await fetch(`${API_BASE_URL}/profile`, {
                headers: { 'X-Rollnumber': rollNumber }
            });

            if (!response.ok) {
                throw new Error('Failed to fetch user role');
            }
            
            const userData = await response.json();
            const role = getRoleStatus(userData.graduationYear);
            setUserRole(role); // Set the role (e.g., 'Alumni' or 'Student')

        } catch (error) {
            console.error("Failed to fetch user role:", error);
            setUserRole('Student'); // Default to non-privileged role on error
        }
    };

    // --- MODIFIED: useFocusEffect to fetch both jobs and user role ---
    useFocusEffect(
        React.useCallback(() => {
            fetchJobs();
            fetchCurrentUserRole(); // Fetch role when screen is focused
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
                <Modal visible={modalVisible} onDismiss={() => setModalVisible(false)} contentContainerStyle={styles.modalContent}>
                    <Text style={styles.modalTitle}>Job Filters (Coming Soon)</Text>
                    <Text>Filter options will go here.</Text>
                </Modal>
            </Portal>

            <View style={styles.contentHeader}>
                <Text style={styles.headerTitle}>Approved Jobs ({jobs.length})</Text>
                <Text style={styles.headerSubtitle}>Discover opportunities verified by the administration.</Text>
            </View>

            {jobs.length === 0 ? (
                <View style={[styles.emptyContainer, styles.center]}>
                    <Text style={styles.emptyText}>No approved jobs posted yet.</Text>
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

            {/* --- MODIFIED: FAB is now conditional --- */}
            {/* Only show the "Add Job" button if the user is an Alumni */}
            {userRole === 'Alumni' && (
                <FAB
                    icon="plus"
                    style={styles.fab}
                    onPress={handleAddJob}
                    color="#fff"
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#eef2f5"
    },
    center: {
        justifyContent: 'center',
        alignItems: 'center',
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
        color: '#1976D2',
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
    listContent: {
        paddingHorizontal: 0,
        paddingBottom: 50,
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
        backgroundColor: "#1976D2",
        elevation: 6,
    },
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