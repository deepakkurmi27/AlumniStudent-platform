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

// --- CORRECTED: Helper function to determine user status ---
const getRoleStatus = (graduationYear) => {
    const currentYear = new Date().getFullYear();
    if (!graduationYear) return 'Student'; // Safety check
    const gradYear = parseInt(graduationYear, 10);
    
    // Only users whose graduation year has PASSED are Alumni.
    if (currentYear > gradYear) { 
        return 'Alumni';
    } else {
        return 'Student';
    }
};

export default function Guidance() {
    const [guidancePosts, setGuidancePosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentUser, setCurrentUser] = useState("");
    const [currentUserRollNumber, setCurrentUserRollNumber] = useState(""); 
    const [isAlumni, setIsAlumni] = useState(false); 

    // Fetch all guidance posts
    const fetchGuidance = async () => {
        // We set loading to true at the start of the loadData function
        // and false here, at the end of the chain.
        try {
            const response = await fetch(`${API_BASE_URL}/guidance`);
            const data = await response.json();
            setGuidancePosts(data.reverse()); 
        } catch (error) {
            console.error("Failed to fetch guidance:", error);
        } finally {
            setLoading(false); // Stop loading after posts are fetched
        }
    };

    // --- MODIFIED: Load user/role from network, then fetch posts ---
    useFocusEffect(
        React.useCallback(() => {
            const loadData = async () => {
                setLoading(true); // Start loading
                try {
                    const rollNumber = await AsyncStorage.getItem(ROLL_NUMBER_KEY);
                    
                    if (!rollNumber) {
                        // Not logged in, set defaults
                        setIsAlumni(false);
                        setCurrentUser("");
                        setCurrentUserRollNumber("");
                    } else {
                        // Logged in, fetch fresh profile to get role
                        const response = await fetch(`${API_BASE_URL}/profile`, {
                            headers: { 'X-Rollnumber': rollNumber }
                        });
                        
                        if (!response.ok) {
                            throw new Error('Failed to fetch user data');
                        }
                        
                        const userData = await response.json();
                        
                        // Set all current user states from the fresh data
                        setCurrentUser(userData.name);
                        setCurrentUserRollNumber(userData.rollnumber);
                        
                        // Determine role using the corrected function
                        const role = getRoleStatus(userData.graduationYear);
                        setIsAlumni(role === 'Alumni');
                    }
                    
                    // Now that we have the user role, fetch guidance posts
                    await fetchGuidance();
                    
                } catch (error) {
                    console.error("Failed to load data:", error);
                    // Set safe defaults on error
                    setIsAlumni(false);
                    setCurrentUser("");
                    setCurrentUserRollNumber("");
                    // Still try to fetch guidance posts even if user fetch fails
                    await fetchGuidance(); 
                }
                // setLoading(false) is now called inside fetchGuidance()
            };
            
            loadData();
        }, [])
    );

    // Delete handler
    const handleDelete = async (id) => {
        if (!currentUserRollNumber) {
            Alert.alert("Authentication Error", "Cannot delete. User ID missing.");
            return;
        }
        
        try {
            const response = await fetch(`${API_BASE_URL}/guidance/${id}`, {
                method: "DELETE",
                headers: { "X-Rollnumber": currentUserRollNumber },
            });

            if (response.ok) {
                Alert.alert("Success", "Guidance deleted successfully.");
                fetchGuidance(); // Refetch posts after deleting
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
                <Text style={styles.headerTitle}>Alumni Guidance ({guidancePosts.length})</Text>
                <Text style={styles.headerSubtitle}>Verified advice and mentorship from Alumni.</Text>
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
                        <GuidanceCard guidance={item} currentUser={currentUser} onDelete={handleDelete} />
                    )}
                    contentContainerStyle={styles.listContent}
                />
            )}

            {/* FAB is now conditional on isAlumni */}
            {isAlumni && (
                <FAB 
                    icon="plus" 
                    style={styles.fab} 
                    onPress={handleAddGuidance} 
                    color="#fff" 
                />
            )}
        </View>
    );
}

// (Styles are unchanged)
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