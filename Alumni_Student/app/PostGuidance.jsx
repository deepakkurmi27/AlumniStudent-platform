import React, { useState, useEffect } from "react";
import { SafeAreaView, ScrollView, StyleSheet, Alert, View } from "react-native";
import { Button, Text, TextInput, Card, DefaultTheme } from "react-native-paper";
import AsyncStorage from "@react-native-async-storage/async-storage";
import API_BASE_URL from "../config/api";
import { router } from "expo-router";
import { Ionicons } from '@expo/vector-icons';

// Define the custom theme outside the component
const customTheme = {
    ...DefaultTheme, // Inherit default theme properties
    colors: {
        ...DefaultTheme.colors,
        text: '#000000', // Force the primary text color to be black
        placeholder: '#666', // Optional: customize placeholder color
    },
};

export default function PostGuidance() {
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [currentUser, setCurrentUser] = useState("");
    const [posterRollNumber, setPosterRollNumber] = useState("");

    useEffect(() => {
        const loadUser = async () => {
            const storedUser = await AsyncStorage.getItem("user");
            if (storedUser) {
                const parsedUser = JSON.parse(storedUser);
                setCurrentUser(parsedUser.name);
                setPosterRollNumber(parsedUser.rollnumber);
            }
        };
        loadUser();
    }, []);

    const handleSubmit = async () => {
        if (!title || !content) {
            Alert.alert("Missing Fields", "Please fill out all fields.");
            return;
        }
        
        if (!posterRollNumber) {
            Alert.alert("Authentication Error", "Cannot post. User ID missing. Please log in again.");
            return;
        }

        try {
            const response = await fetch(`${API_BASE_URL}/guidance`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "X-User": currentUser,
                    "X-Rollnumber": posterRollNumber,
                },
                body: JSON.stringify({ title, content }),
            });

            if (response.ok) {
                Alert.alert(
                    "Success",
                    "Guidance posted successfully! It is now pending administrator review."
                );
                router.back();
            } else {
                const errorData = await response.json().catch(() => ({}));
                Alert.alert("Error", errorData.message || "Failed to post guidance. Check server response.");
            }
        } catch (error) {
            console.error("Error posting guidance:", error);
            Alert.alert("Error", "Could not connect to the server.");
        }
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <ScrollView contentContainerStyle={styles.scrollContent}>
                
                <View style={styles.visualHeader}>
                    <Text style={styles.headerTitle}>Share Your Guidance</Text>
                    <Text style={styles.headerSubtitle}>
                        Your mentorship is valuable! Post your advice for review.
                    </Text>
                    <View style={styles.iconInfo}>
                        <Ionicons name="shield-checkmark-outline" size={18} color="#4CAF50" />
                        <Text style={styles.reviewText}>Awaiting Admin Review</Text>
                    </View>
                </View>

                <Card style={styles.cardContainer}>
                    <Card.Content>
                        <TextInput
                            label="Title (e.g., Topic of advice)"
                            value={title}
                            onChangeText={setTitle}
                            style={styles.input}
                            mode="outlined"
                            theme={customTheme}
                            left={<TextInput.Icon icon="lightbulb-on-outline" color="#FF9800" />}
                        />

                        <TextInput
                            label="Detailed Advice / Content"
                            value={content}
                            onChangeText={setContent}
                            style={styles.contentInput}
                            mode="outlined"
                            multiline
                            numberOfLines={8}
                            textAlignVertical="top"
                            placeholder="Share your detailed advice here..."
                            theme={customTheme}
                        />

                        <Text style={styles.posterInfo}>
                           Posting as: <Text style={{fontWeight: 'bold'}}>{currentUser || 'Loading User...'}</Text>
                        </Text>

                        <Button
                            mode="contained"
                            onPress={handleSubmit}
                            style={styles.postButton}
                            icon="send-circle"
                        >
                            Submit for Review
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
        backgroundColor: "#f5f5f5",
    },
    scrollContent: {
        padding: 20,
    },
    visualHeader: {
        padding: 10,
        marginBottom: 20,
        borderLeftWidth: 4,
        borderLeftColor: '#FF9800',
        backgroundColor: '#fff',
        borderRadius: 8,
        elevation: 2,
    },
    headerTitle: {
        fontSize: 22,
        fontWeight: "bold",
        color: "#333",
        marginBottom: 5,
    },
    headerSubtitle: {
        fontSize: 14,
        color: "#333",
        marginBottom: 10,
    },
    iconInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 5,
    },
    reviewText: {
        fontSize: 12,
        color: '#4CAF50',
        fontWeight: '600',
        marginLeft: 5,
    },
    cardContainer: {
        borderRadius: 10,
        elevation: 5,
        backgroundColor: '#fff',
    },
    input: {
        marginBottom: 15,
        backgroundColor: '#f9f9f9',
    },
    contentInput: {
        minHeight: 150,
        marginBottom: 15,
        backgroundColor: '#f9f9f9',
    },
    posterInfo: {
        fontSize: 12,
        color: '#131212ff',
        textAlign: 'center',
        marginBottom: 15,
        fontWeight: '500',
    },
    postButton: {
        marginTop: 10,
        paddingVertical: 4,
        backgroundColor: "#4CAF50",
    },
});

