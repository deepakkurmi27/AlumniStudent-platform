import { router } from "expo-router";
import React, { useState, useEffect } from "react";
import { ScrollView, Alert, StyleSheet, View, SafeAreaView } from "react-native";
import { TextInput, Button, Card, Title, Text, DefaultTheme } from "react-native-paper"; // ⭐ IMPORT DefaultTheme
import AsyncStorage from "@react-native-async-storage/async-storage";
import API_BASE_URL from "../config/api";
import { MaterialCommunityIcons } from '@expo/vector-icons'; 

// Configuration for AsyncStorage Key
const ROLL_NUMBER_KEY = "userRollNumber"; 

// ⭐ DEFINE THEME LOCALLY TO ENFORCE BLACK TEXT COLOR
const customTheme = {
    ...DefaultTheme, // Inherit default theme properties
    colors: {
        ...DefaultTheme.colors,
        // Using 'onSurface' is the typical way to control input text color in Paper
        onSurface: '#000000', 
        text: '#000000', // Legacy field, often used for generic Text components
        placeholder: '#666', 
    },
};

export default function PostJobs() {
    const [title, setTitle] = useState("");
    const [company, setCompany] = useState("");
    const [location, setLocation] = useState("");
    const [salary, setSalary] = useState("");
    const [description, setDescription] = useState("");
    const [link, setLink] = useState("");
    const [userName, setUserName] = useState("");
    const [posterRollNumber, setPosterRollNumber] = useState(""); 
    
    // Define the explicit black text input style for the description field (as a fallback)
    const blackTextInputStyle = { color: '#000000' };

    // ✅ Load logged-in user details (omitted for brevity)
    useEffect(() => {
        const loadUser = async () => {
            const storedUser = await AsyncStorage.getItem("user");
            if (storedUser) {
                const parsedUser = JSON.parse(storedUser);
                setUserName(parsedUser.name);
                setPosterRollNumber(parsedUser.rollnumber); 
            } else {
                const rollNumber = await AsyncStorage.getItem(ROLL_NUMBER_KEY);
                if (rollNumber) {
                    setPosterRollNumber(rollNumber);
                }
            }
        };
        loadUser();
    }, []);

    const handlePost = async () => {
        if (!title || !company || !link) {
            Alert.alert("Required Fields", "Please fill in Job Title, Company, and Form link.");
            return;
        }
        
        if (!posterRollNumber) {
            Alert.alert("Authentication Error", "Cannot post job. User identity not found.");
            return;
        }

        const newJob = {
            title,
            company,
            location,
            salary,
            description,
            link,
            postedBy: userName || "Anonymous",
            posterRollNumber: posterRollNumber, 
        };

        try {
            const response = await fetch(`${API_BASE_URL}/jobs`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(newJob),
            });

            if (response.ok) {
                Alert.alert("Success", "Job posted successfully! It is now pending administrator review.");
                router.back();
            } else {
                const errorData = await response.json().catch(() => ({}));
                Alert.alert("Error", `Failed to post job: ${errorData.message || "Unknown server error"}`);
            }
        } catch (error) {
            console.error("Network error:", error);
            Alert.alert("Error", "Could not connect to the server.");
        }
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <ScrollView contentContainerStyle={styles.scrollContent}>
                
                {/* Visual Header Block */}
                <View style={styles.visualHeader}>
                    <Title style={styles.headerTitle}>Post a New Opportunity</Title>
                    <Text style={styles.headerSubtitle}>
                        Your job post requires admin approval before appearing on the public feed.
                    </Text>
                    <View style={styles.iconInfo}>
                        <MaterialCommunityIcons name="lock-check-outline" size={18} color="#FF9800" />
                        <Text style={styles.reviewText}>Pending Review Status</Text>
                    </View>
                </View>

                <Card style={styles.cardContainer}>
                    <Card.Content>
                        {/* Title Input */}
                        <TextInput 
                            label="Job Title *" 
                            value={title} 
                            onChangeText={setTitle} 
                            style={styles.input} 
                            mode="outlined" 
                            theme={customTheme} // ⭐ Apply custom theme
                            inputStyle={blackTextInputStyle} // Apply input style for robustness
                            left={<TextInput.Icon icon="briefcase" color="#1976D2" />} 
                        />
                        {/* Company Input */}
                        <TextInput 
                            label="Company Name *" 
                            value={company} 
                            onChangeText={setCompany} 
                            style={styles.input} 
                            mode="outlined" 
                            theme={customTheme} // ⭐ Apply custom theme
                            inputStyle={blackTextInputStyle}
                            left={<TextInput.Icon icon="domain" color="#1976D2" />} 
                        />
                        
                        <View style={styles.row}>
                            {/* Location Input */}
                            <TextInput 
                                label="Location" 
                                value={location} 
                                onChangeText={setLocation} 
                                style={styles.inputHalf} 
                                mode="outlined" 
                                theme={customTheme} // ⭐ Apply custom theme
                                inputStyle={blackTextInputStyle}
                                left={<TextInput.Icon icon="map-marker-outline" color="#1976D2" />} 
                            />
                            {/* Salary Input */}
                            <TextInput 
                                label="Salary / Package" 
                                value={salary} 
                                onChangeText={setSalary} 
                                style={styles.inputHalf} 
                                mode="outlined" 
                                theme={customTheme} // ⭐ Apply custom theme
                                inputStyle={blackTextInputStyle}
                                left={<TextInput.Icon icon="currency-inr" color="#4CAF50" />} 
                            />
                        </View>
                        
                        {/* Link Input */}
                        <TextInput 
                            label="Application Link *" 
                            value={link} 
                            onChangeText={setLink} 
                            style={styles.input} 
                            mode="outlined" 
                            theme={customTheme} // ⭐ Apply custom theme
                            inputStyle={blackTextInputStyle}
                            left={<TextInput.Icon icon="link" color="#1976D2" />} 
                            placeholder="Must be a valid URL" 
                            keyboardType="url"
                        />

                        {/* Description Input */}
                        <TextInput 
                            label="Job Description" 
                            value={description} 
                            onChangeText={setDescription} 
                            style={[styles.input, styles.descriptionInput]} 
                            mode="outlined" 
                            theme={customTheme} // ⭐ Apply custom theme
                            inputStyle={blackTextInputStyle}
                            multiline 
                            numberOfLines={5} 
                            textAlignVertical="top" 
                        />
                        
                        <Text style={styles.posterInfo}>
                            Posting as: **{userName || 'Loading User...'}**
                        </Text>

                        <Button 
                            mode="contained" 
                            onPress={handlePost} 
                            style={styles.postButton}
                            icon="send-circle"
                        >
                            Post for Review
                        </Button>
                    </Card.Content>
                </Card>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: "#eef2f5", 
    },
    scrollContent: {
        padding: 15,
        paddingBottom: 40,
    },
    // ⭐ INPUT COLOR STYLE DEFINITION (Kept separate for inputStyle prop)
    textInputColor: {
        color: '#000000', 
    },
    // --- Visual Header Styles ---
    visualHeader: {
        padding: 15,
        marginBottom: 20,
        borderLeftWidth: 4,
        borderLeftColor: '#1976D2', 
        backgroundColor: '#fff',
        borderRadius: 8,
        elevation: 2,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: "bold",
        color: "#1976D2",
        marginBottom: 5,
    },
    headerSubtitle: {
        fontSize: 14,
        color: "#555",
        marginBottom: 10,
    },
    iconInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 5,
    },
    reviewText: {
        fontSize: 12,
        color: '#FF9800',
        fontWeight: '600',
        marginLeft: 5,
    },
    // --- Card & Input Styles ---
    cardContainer: {
        borderRadius: 10,
        elevation: 5, 
        backgroundColor: '#fff',
    },
    input: {
        marginBottom: 15,
        backgroundColor: '#f9f9f9',
    },
    descriptionInput: {
        minHeight: 100,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 15,
    },
    inputHalf: {
        width: '48%',
        backgroundColor: '#f9f9f9',
    },
    posterInfo: {
        fontSize: 12,
        color: '#777',
        textAlign: 'center',
        marginBottom: 15,
        fontWeight: '500',
    },
    postButton: {
        marginTop: 10,
        paddingVertical: 4,
        backgroundColor: "#1976D2", 
    },
});