// Located at: app/Profile.jsx

import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from '@react-navigation/native';
import { Stack, router } from "expo-router";
import React, { useState } from 'react';
import { 
    View, Text, StyleSheet, SafeAreaView, ScrollView, 
    ActivityIndicator, Alert, TouchableOpacity
} from 'react-native';
import { Card, Title, Paragraph, Button, Divider, Avatar, TextInput } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import API_BASE_URL from "../config/api"; 

// --- Configuration ---
const ROLL_NUMBER_KEY = "userRollNumber"; 
const PROFILE_API_ENDPOINT = `${API_BASE_URL}/profile`;

// --- INITIAL STATE (Empty until data is loaded) ---
const INITIAL_USER_STATE = {
    id: null,
    name: "", 
    email: "",
    rollnumber: "",
    branch: "",
    graduationYear: "",
    // profileComplete removed from state definition
};
// --------------------------------------------------------

// --- Helper Functions ---
const getRoleStatus = (graduationYear) => {
    const currentYear = new Date().getFullYear();
    const gradYear = parseInt(graduationYear, 10);
    if (!gradYear) return 'Student';
    return currentYear > gradYear ? 'Alumni' : 'Student';
};

// NOTE: calculateProfileComplete is removed as it is no longer needed

// --- Main Component ---
const Profile = () => {
    // profileComplete removed from initial state usage
    const [user, setUser] = useState(INITIAL_USER_STATE); 
    const [editing, setEditing] = useState(false); 
    const [form, setForm] = useState(INITIAL_USER_STATE); 
    const [loading, setLoading] = useState(false);
    
    const [loggedInRollNumber, setLoggedInRollNumber] = useState(null); 
    const userStatus = getRoleStatus(user.graduationYear);
    const displayBranchCode = user.branch ? user.branch.toUpperCase() : 'N/A';

    const fetchCurrentUser = async () => {
        setLoading(true);
        let rollNumber = await AsyncStorage.getItem(ROLL_NUMBER_KEY);
        
        if (!rollNumber) {
            Alert.alert("Authentication Error", "You must log in to view your profile.");
            setLoading(false);
            return;
        }
        setLoggedInRollNumber(rollNumber);

        try {
            const response = await fetch(PROFILE_API_ENDPOINT, {
                headers: { 'X-Rollnumber': rollNumber, },
            });

            if (response.status === 404) {
                setUser(prev => ({...prev, rollnumber: rollNumber, name: "New User"}));
                setForm(prev => ({...prev, rollnumber: rollNumber, name: ""}));
                setEditing(true); 
                Alert.alert("Welcome!", "Profile not found. Please create it now.");
                return;
            }
            if (!response.ok) {
                throw new Error(`Failed to fetch profile: ${response.status}`);
            }

            const data = await response.json();
            // Removed profileComplete calculation from userData
            const userData = { ...data };
            
            setUser(userData); 
            setForm(userData);
        } catch (error) {
            console.error("Failed to fetch user profile:", error);
            Alert.alert("Network Error", "Could not load profile data. Check backend connection.");
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        React.useCallback(() => {
            fetchCurrentUser();
        }, [])
    );

    const handleSave = async () => {
        setLoading(true);
        
        if (!loggedInRollNumber) {
            Alert.alert("Error", "User identity missing. Cannot save.");
            setLoading(false);
            return;
        }

        try {
            const dataToSend = {
                ...form,
                email: form.email || `user_${loggedInRollNumber}@placeholder.com`,
            };

            const response = await fetch(PROFILE_API_ENDPOINT, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'X-Rollnumber': loggedInRollNumber, 
                },
                body: JSON.stringify(dataToSend), 
            });

            if (!response.ok && response.status !== 201) { 
                 throw new Error(`Failed to save profile: ${response.status}`);
            }
            
            const savedData = await response.json(); 
            // Removed profileComplete calculation from updatedUser
            const updatedUser = { ...savedData };
            
            setUser(updatedUser); 
            setEditing(false);
            Alert.alert("Success", "Profile updated successfully!");

        } catch (error) {
            console.error("Failed to update profile:", error);
            Alert.alert("Error", "Failed to save changes. Check server constraints (Email uniqueness, etc.).");
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (key, value) => {
        setForm(prev => ({ ...prev, [key]: value }));
    };

    const UserHeader = () => (
        <View style={styles.headerCard}>
            <View style={styles.headerContent}>
                <Avatar.Text 
                    size={80} 
                    label={user.name ? user.name.charAt(0) : '?'} 
                    style={[
                        styles.profileAvatar, 
                        { backgroundColor: userStatus === 'Alumni' ? '#FF9800' : '#4CAF50' } 
                    ]} 
                />
                <Title style={styles.profileTitle}>{user.name || "Set Up Profile"}</Title>
                
                {/* Status Only */}
                <Paragraph style={styles.profileStatus}>
                    <Text>{userStatus} </Text>
                </Paragraph>
            </View>
            
            {/* ⭐ REMOVED: Profile Completion Widget (completionContainer) */}
        </View>
    );

    const ViewMode = () => (
        <View style={styles.detailsContainer}>
            <Text style={styles.detailLabel}>Email</Text>
            <Text style={styles.detailValue}>{user.email || 'N/A'}</Text>
            <Divider style={styles.divider} />
            
            <Text style={styles.detailLabel}>Roll Number</Text>
            <Text style={styles.detailValue}>{user.rollnumber || 'N/A'}</Text>
            <Divider style={styles.divider} />

            <Text style={styles.detailLabel}>Branch</Text>
            <Text style={styles.detailValue}>{displayBranchCode}</Text>
            <Divider style={styles.divider} />

            <Text style={styles.detailLabel}>Graduation Year</Text>
            <Text style={styles.detailValue}>{user.graduationYear || 'N/A'}</Text>
            <Divider style={styles.divider} />

            <Button 
                mode="contained" 
                onPress={() => setEditing(true)} 
                style={styles.editButton}
                icon="account-edit"
            >
                Edit Profile
            </Button>
        </View>
    );

    const EditMode = () => (
        <View style={styles.detailsContainer}>
            <Text style={styles.editModeHeader}>
                {user.id ? "Edit Details" : "Create New Profile"}
            </Text>
            <Divider style={styles.divider} />
            
            <TextInput
                label="Full Name"
                value={form.name}
                onChangeText={(text) => handleInputChange('name', text)}
                style={styles.input}
                mode="outlined"
            />
            <TextInput
                label="Email"
                value={form.email}
                onChangeText={(text) => handleInputChange('email', text)}
                style={styles.input}
                mode="outlined"
                keyboardType="email-address"
            />
            <TextInput
                label="Branch Code (e.g., cse, mech)"
                value={form.branch}
                onChangeText={(text) => handleInputChange('branch', text.toLowerCase())}
                style={styles.input}
                mode="outlined"
            />
            <TextInput
                label="Graduation Year"
                value={form.graduationYear}
                onChangeText={(text) => handleInputChange('graduationYear', text)}
                style={styles.input}
                mode="outlined"
                keyboardType="numeric"
            />
            <TextInput
                label="Roll Number (Locked)"
                value={form.rollnumber}
                style={styles.input}
                mode="outlined"
                disabled={true} 
            />
            
            <Button 
                mode="contained" 
                onPress={handleSave} 
                loading={loading}
                disabled={loading}
                style={styles.saveButton}
                icon="content-save"
            >
                {user.id ? "Save Changes" : "Create Profile"}
            </Button>
            <Button 
                mode="outlined" 
                onPress={() => { setEditing(false); setForm(user); }} 
                style={styles.cancelButton}
            >
                Cancel
            </Button>
        </View>
    );

    if (loading) {
        return (
            <SafeAreaView style={[styles.container, styles.center]}>
                <ActivityIndicator size="large" color="#1976D2" />
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <Stack.Screen options={{ headerShown: false, }} />
            
            {/* Custom Header Bar */}
            <View style={styles.customHeader}>
                <TouchableOpacity onPress={() => router.back()} style={styles.closeButton}>
                    <Ionicons name="close" size={28} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.customHeaderTitle}>My Profile</Text>
                
                {/* Action Button */}
                {!editing && (
                    <Button 
                        onPress={() => setEditing(true)} 
                        icon="pencil"
                        labelStyle={{color: '#fff', fontSize: 14}}
                        uppercase={false}
                        mode="text"
                    >
                        Edit
                    </Button>
                )}
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>
                <UserHeader /> 
                <Card style={styles.detailCard}>
                    <Card.Content>
                        {editing ? <EditMode /> : <ViewMode />}
                    </Card.Content>
                </Card>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    scrollContent: {
        paddingBottom: 40,
        // Adjusted padding top to compensate for removed widget padding
    },
    
    // --- Custom Header Styles ---
    customHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 15,
        paddingTop: 45, 
        paddingBottom: 15,
        backgroundColor: '#1976D2', 
    },
    customHeaderTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#fff',
        position: 'absolute',
        width: '100%',
        textAlign: 'center',
        paddingTop: 50,
    },
    closeButton: {
        zIndex: 10,
        padding: 5,
    },

    // --- Profile Header Card (Dynamic/Attractive) ---
    headerCard: {
        backgroundColor: '#1976D2', 
        paddingTop: 0,
        paddingBottom: 25,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
        elevation: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 5,
        marginBottom: 20,
        marginTop: -50, 
        // Padding bottom slightly reduced since completion container is gone
        paddingBottom: 40, 
    },
    headerContent: {
        alignItems: 'center',
        paddingVertical: 20,
            paddingTop: 50,
    },
    profileAvatar: {
        marginBottom: 10,
        borderWidth: 3,
        borderColor: '#fff',
    },
    profileTitle: {
        fontSize: 26,
        fontWeight: '900',
        color: '#fff',
        marginTop: 5,
    },
    profileStatus: {
        fontSize: 16,
        color: '#E0E0E0',
        // Styles for the status text
    },
    
    // ⭐ REMOVED STYLES: completionContainer, completionText, progressBar, progressBarFill
    
    // --- Detail & Edit Card Styles ---
    detailCard: {
        marginHorizontal: 15,
        borderRadius: 10,
        marginTop: -30, 
        elevation: 3,
        backgroundColor: '#fff',
    },
    detailsContainer: {
        paddingHorizontal: 5,
        paddingVertical: 10,
    },
    detailLabel: {
        fontSize: 12,
        color: '#777',
        marginTop: 10,
    },
    detailValue: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
        paddingVertical: 4,
    },
    divider: {
        marginVertical: 10,
    },
    input: {
        marginBottom: 15,
    },
    editModeHeader: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 10,
        color: '#333',
    },
    editButton: {
        marginTop: 20,
        backgroundColor: '#1976D2',
    },
    saveButton: {
        marginTop: 20,
        backgroundColor: '#4CAF50',
    },
    cancelButton: {
        marginTop: 10,
    },
    emptyText: {
        textAlign: 'center',
        color: '#999',
    }
});

export default Profile;