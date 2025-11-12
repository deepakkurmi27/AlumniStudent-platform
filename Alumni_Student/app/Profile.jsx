// Located at: app/Profile.jsx

import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from '@react-navigation/native';
import { Stack, router } from "expo-router";
import React, { useState, useCallback } from 'react';
import {
    View, Text, StyleSheet, SafeAreaView, ScrollView,
    ActivityIndicator, Alert, TouchableOpacity
} from 'react-native';
import {
    Card, Title, Paragraph, Button, Divider, Avatar, TextInput,
    SegmentedButtons, List, IconButton,
    Chip
} from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import API_BASE_URL from "../config/api";

// --- Configuration ---
const ROLL_NUMBER_KEY = "userRollNumber";
const PROFILE_API_ENDPOINT = `${API_BASE_URL}/profile`;
const EXPERIENCE_API_ENDPOINT = `${API_BASE_URL}/experience`;

// --- INITIAL STATE ---
const INITIAL_USER_STATE = {
    id: null, name: "", email: "", rollnumber: "",
    branch: "", graduationYear: "",
    experiences: [],
    skills: ""
};

const INITIAL_EXP_FORM_STATE = {
    company: "", role: "", duration: "", description: "",
};
// --------------------------------------------------------

// --- Helper Functions ---
const getRoleStatus = (graduationYear) => {
    const currentYear = new Date().getFullYear();
    const gradYear = parseInt(graduationYear, 10);
    if (!gradYear) return 'Student';
    return currentYear > gradYear ? 'Alumni' : 'Student';
};

// --------------------------------------------------------
// --- SUB-COMPONENTS (MOVED OUTSIDE) ---
// --------------------------------------------------------

// --- UserHeader Component ---
const UserHeader = React.memo(({ user, userStatus }) => (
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
            <Paragraph style={styles.profileStatus}>
                <Text>{userStatus} </Text>
            </Paragraph>
        </View>
    </View>
));

// --- ViewMode Component ---
// --- MODIFIED: This is now the main component for the Details tab ---
const ViewMode = React.memo(({ 
    user, 
    form, 
    displayBranchCode, 
    isEditingSkills, 
    setIsEditingSkills,
    handleInputChange,
    handleSave,
    loading,
    setForm
}) => {
    
    // Helper to render skills (Display Only)
    const renderSkillsChips = () => {
        if (!user.skills || user.skills.trim() === "") {
            return <Text style={styles.detailValue}>No skills added</Text>;
        }
        const skillsArray = user.skills.split(',').filter(skill => skill.trim() !== "");
        return (
            <View style={styles.chipContainer}>
                {skillsArray.map((skill, index) => (
                    <Chip key={index} style={styles.chip} icon="star-outline">{skill.trim()}</Chip>
                ))}
            </View>
        );
    };

    // Helper to render the skills edit UI
    const renderSkillsEdit = () => (
        <View>
            <TextInput
                label="Skills (comma-separated, e.g. Java, React)"
                value={form.skills}
                onChangeText={(text) => handleInputChange('skills', text)}
                style={styles.input}
                mode="outlined"
            />
            <Button
                mode="contained"
                onPress={handleSave}
                loading={loading}
                disabled={loading}
                style={styles.saveButton}
                icon="content-save"
            >
                Save Skills
            </Button>
            <Button
                mode="outlined"
                onPress={() => { setIsEditingSkills(false); setForm(user); }}
                style={styles.cancelButton}
            >
                Cancel
            </Button>
        </View>
    );

    return (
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

            {/* --- MODIFIED: Skills Section --- */}
            <View style={styles.skillsHeader}>
                <Text style={styles.detailLabel}>Skills</Text>
                {!isEditingSkills && (
                    <IconButton
                        icon="pencil"
                        size={20}
                        onPress={() => {
                            setForm(user); // Ensure form is in sync before editing
                            setIsEditingSkills(true);
                        }}
                    />
                )}
            </View>
            
            {isEditingSkills ? renderSkillsEdit() : renderSkillsChips()}
            {/* --- End Modified Section --- */}

            {/* --- REMOVED: Edit Profile Button --- */}
        </View>
    );
});


// --- REMOVED: EditMode Component ---


// --- UserExperience Component (No Changes) ---
const UserExperience = React.memo(({
    isAddingExperience,
    newExpForm,
    handleExperienceInputChange,
    handleSaveExperience,
    handleCancelAddExperience,
    handleDeleteExperience,
    expLoading,
    experiences,
    editing, // This prop is no longer passed, but we can leave it
    setIsAddingExperience
}) => (
    <View style={styles.detailsContainer}>
        {isAddingExperience ? (
            <View>
                <Text style={styles.editModeHeader}>Add New Experience</Text>
                <TextInput
                    label="Company Name"
                    value={newExpForm.company}
                    onChangeText={(text) => handleExperienceInputChange('company', text)}
                    style={styles.input}
                    mode="outlined"
                />
                <TextInput
                    label="Role / Position"
                    value={newExpForm.role}
                    onChangeText={(text) => handleExperienceInputChange('role', text)}
                    style={styles.input}
                    mode="outlined"
                />
                <TextInput
                    label="Duration (e.g., 2023-Present)"
                    value={newExpForm.duration}
                    onChangeText={(text) => handleExperienceInputChange('duration', text)}
                    style={styles.input}
                    mode="outlined"
                />
                <TextInput
                    label="Description (Optional)"
                    value={newExpForm.description}
                    onChangeText={(text) => handleExperienceInputChange('description', text)}
                    style={styles.input}
                    mode="outlined"
                    multiline
                />
                <Button
                    mode="contained"
                    onPress={handleSaveExperience}
                    style={styles.saveButton}
                    loading={expLoading}
                    disabled={expLoading}
                >
                    Save Experience
                </Button>
                <Button
                    mode="outlined"
                    onPress={handleCancelAddExperience}
                    style={styles.cancelButton}
                >
                    Cancel
                </Button>
            </View>
        ) : (
            <Button
                mode="contained"
                icon="plus"
                onPress={() => setIsAddingExperience(true)}
                style={styles.editButton}
                // disabled={editing} // No longer needed
            >
                Add Experience
            </Button>
        )}
        <Divider style={styles.divider} />
        <List.Section>
            <List.Subheader style={styles.expListHeader}>Work History</List.Subheader>
            {expLoading && !isAddingExperience && <ActivityIndicator />}
            {experiences.length === 0 && !expLoading && (
                <Text style={styles.emptyText}>No work experience added yet.</Text>
            )}
            {experiences.map((exp) => (
                <List.Item
                    key={exp.id}
                    title={exp.role}
                    description={`${exp.company} • ${exp.duration}`}
                    titleStyle={styles.expTitle}
                    descriptionStyle={styles.expDescription}
                    left={() => <List.Icon icon="briefcase" color="#1976D2" />}
                    right={() => (
                        <IconButton
                            icon="delete-outline"
                            size={20}
                            onPress={() => handleDeleteExperience(exp.id)}
                        />
                    )}
                />
            ))}
        </List.Section>
    </View>
));

// --------------------------------------------------------
// --- MAIN COMPONENT ---
// --------------------------------------------------------
const Profile = () => {
    const [user, setUser] = useState(INITIAL_USER_STATE);
    // --- REMOVED: editing state ---
    const [form, setForm] = useState(INITIAL_USER_STATE);
    const [loading, setLoading] = useState(false);
    const [loggedInRollNumber, setLoggedInRollNumber] = useState(null);

    // --- NEW: State for editing skills ---
    const [isEditingSkills, setIsEditingSkills] = useState(false);

    const [activeTab, setActiveTab] = useState('details');
    const [experiences, setExperiences] = useState([]);
    const [expLoading, setExpLoading] = useState(false);
    const [isAddingExperience, setIsAddingExperience] = useState(false);
    const [newExpForm, setNewExpForm] = useState(INITIAL_EXP_FORM_STATE);

    const userStatus = getRoleStatus(user.graduationYear);
    const displayBranchCode = user.branch ? user.branch.toUpperCase() : 'N/A';

    useFocusEffect(
        useCallback(() => {
            const loadData = async () => {
                setLoading(true);
                let rollNumber = await AsyncStorage.getItem(ROLL_NUMBER_KEY);

                if (!rollNumber) {
                    Alert.alert("Authentication Error", "You must log in.");
                    setLoading(false);
                    router.replace('/login');
                    return;
                }
                setLoggedInRollNumber(rollNumber);

                try {
                    const response = await fetch(PROFILE_API_ENDPOINT, {
                        headers: { 'X-Rollnumber': rollNumber },
                    });

                    if (response.status === 404) {
                        setUser(prev => ({ ...prev, rollnumber: rollNumber, name: "New User" }));
                        setForm(prev => ({ ...prev, rollnumber: rollNumber, name: "" }));
                        // --- MODIFIED: Don't force full edit mode ---
                        // setEditing(true); 
                        setActiveTab('details');
                        Alert.alert("Welcome!", "Profile not found. Please create it now.");
                        return;
                    }
                    if (!response.ok) {
                        throw new Error(`Failed to fetch profile: ${response.status}`);
                    }
                    
                    const data = await response.json();
                    
                    setUser(data);
                    setForm(data);
                    setExperiences(data.experiences || []);

                } catch (error)
                 {
                    console.error("Failed to fetch user data:", error);
                    Alert.alert("Network Error", "Could not load profile data.");
                } finally {
                    setLoading(false);
                }
            };

            loadData();
        }, [])
    );

    // --- MODIFIED: This function now only saves skills ---
    const handleSave = useCallback(async () => {
        setLoading(true);
        if (!loggedInRollNumber) {
            Alert.alert("Error", "User identity missing. Cannot save.");
            setLoading(false);
            return;
        }
        try {
            // dataToSend now sends the whole form, but only 'skills' was editable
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
            
            const updatedUser = { ...form, ...savedData }; 

            setUser(updatedUser);
            setForm(updatedUser);
            // --- MODIFIED: Turn off skills editing ---
            setIsEditingSkills(false);
            Alert.alert("Success", "Profile updated successfully!");
        } catch (error) {
            console.error("Failed to update profile:", error);
            Alert.alert("Error", "Failed to save changes.");
        } finally {
            setLoading(false);
        }
    }, [form, loggedInRollNumber]);

    const handleInputChange = useCallback((key, value) => {
        setForm(prev => ({ ...prev, [key]: value }));
    }, []);

    // --- Experience Handlers (No Changes) ---
    const handleExperienceInputChange = useCallback((key, value) => {
        setNewExpForm(prev => ({ ...prev, [key]: value }));
    }, []);

    const handleSaveExperience = useCallback(async () => {
        setExpLoading(true);
        try {
            const response = await fetch(EXPERIENCE_API_ENDPOINT, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-Rollnumber': loggedInRollNumber,
                },
                body: JSON.stringify(newExpForm),
            });

            if (!response.ok) {
                throw new Error(`Failed to save experience: ${response.status}`);
            }
            const savedExperience = await response.json();
            setExperiences(prev => [savedExperience, ...prev]);
            setIsAddingExperience(false);
            setNewExpForm(INITIAL_EXP_FORM_STATE);
            Alert.alert("Success", "Experience added!");
        } catch (error) {
            console.error("Failed to save experience:", error);
            Alert.alert("Error", "Could not save experience.");
        } finally {
            setExpLoading(false);
        }
    }, [newExpForm, loggedInRollNumber]);

    const handleCancelAddExperience = useCallback(() => {
        setIsAddingExperience(false);
        setNewExpForm(INITIAL_EXP_FORM_STATE);
    }, []);

    const handleDeleteExperience = useCallback(async (experienceId) => {
        Alert.alert(
            "Confirm Delete",
            "Are you sure you want to delete this experience?",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            const response = await fetch(`${EXPERIENCE_API_ENDPOINT}/${experienceId}`, {
                                method: 'DELETE',
                                headers: {
                                    'X-Rollnumber': loggedInRollNumber,
                                },
                            });
                            if (!response.ok) {
                                throw new Error(`Failed to delete: ${response.status}`);
                            }
                            setExperiences(prev =>
                                prev.filter(exp => exp.id !== experienceId)
                            );
                            Alert.alert("Success", "Experience deleted.");
                        } catch (error) {
                            console.error("Failed to delete experience:", error);
                            Alert.alert("Error", "Could not delete experience.");
                        }
                    }
                }
            ]
        );
    }, [loggedInRollNumber]);

    if (loading && !loggedInRollNumber) {
        return (
            <SafeAreaView style={[styles.container, styles.center]}>
                <ActivityIndicator size="large" color="#1976D2" />
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <Stack.Screen options={{ headerShown: false, }} />
            <View style={styles.customHeader}>
                <TouchableOpacity onPress={() => router.back()} style={styles.closeButton}>
                    <Ionicons name="close" size={28} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.customHeaderTitle}>My Profile</Text>
                {/* --- REMOVED: Edit Button from Header --- */}
            </View>
            <ScrollView contentContainerStyle={styles.scrollContent}>
                <UserHeader user={user} userStatus={userStatus} />
                <Card style={styles.detailCard}>
                    <Card.Content>
                        <SegmentedButtons
                            value={activeTab}
                            onValueChange={setActiveTab}
                            style={styles.segmentedButtons}
                            // --- MODIFIED: Disable tabs only if editing skills ---
                            disabled={isEditingSkills}
                            buttons={[
                                { value: 'details', label: 'Details', icon: 'account-details' },
                                { value: 'experience', label: 'Experience', icon: 'briefcase-variant' },
                            ]}
                        />
                        
                        {/* --- MODIFIED: Simplified Conditional Render --- */}
                        {activeTab === 'details' ?
                            (<ViewMode
                                user={user}
                                form={form}
                                displayBranchCode={displayBranchCode}
                                isEditingSkills={isEditingSkills}
                                setIsEditingSkills={setIsEditingSkills}
                                handleInputChange={handleInputChange}
                                handleSave={handleSave}
                                loading={loading}
                                setForm={setForm}
                            />) :
                            (<UserExperience
                                isAddingExperience={isAddingExperience}
                                newExpForm={newExpForm}
                                handleExperienceInputChange={handleExperienceInputChange}
                                handleSaveExperience={handleSaveExperience}
                                handleCancelAddExperience={handleCancelAddExperience}
                                handleDeleteExperience={handleDeleteExperience} 
                                expLoading={expLoading}
                                experiences={experiences}
                                setIsAddingExperience={setIsAddingExperience}
                            />)
                        }
                    </Card.Content>
                </Card>
            </ScrollView>
        </SafeAreaView>
    );
};

// --------------------------------------------------------
// --- STYLES ---
// --- MODIFIED: Added skillsHeader style ---
// --------------------------------------------------------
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
    },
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
    },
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
    segmentedButtons: {
        marginVertical: 15,
        marginHorizontal: 5,
    },
    detailLabel: {
        fontSize: 12,
        color: '#777',
        marginTop: 8,
    },
    detailValue: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
        paddingVertical: 4,
    },
    divider: {
        marginVertical: 12,
    },
    input: {
        marginBottom: 15,
    },
    editModeHeader: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 15,
        color: '#333',
        textAlign: 'center',
    },
    editButton: { // This is now used for "Add Experience"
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
        paddingVertical: 20,
    },
    expListHeader: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
        paddingLeft: 0,
    },
    expTitle: {
        fontWeight: 'bold',
        color: '#111',
    },
    expDescription: {
        color: '#555',
    },
    chipContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginTop: 5,
    },
    chip: {
        marginRight: 5,
        marginBottom: 5,
        backgroundColor: '#944cd8ff',
    },
    // --- NEW STYLE ---
    skillsHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 8, // Use same margin as detailLabel
    }
});

export default Profile;