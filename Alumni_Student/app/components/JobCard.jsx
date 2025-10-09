import React from "react";
import { View, Text, Linking, Alert, StyleSheet } from "react-native";
import { Card, Button, Title, Paragraph } from "react-native-paper";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import API_BASE_URL from "../../config/api.jsx";

// --- Configuration ---
const ROLL_NUMBER_KEY = "userRollNumber"; 

export default function JobCard({ job, onJobDeleted }) {
    if (!job) return null;

    // ⭐ STATE: Store the logged-in user's Roll Number
    const [userRollNumber, setUserRollNumber] = React.useState(""); 

    // Load logged-in user's Roll Number
    React.useEffect(() => {
        const loadRollNumber = async () => {
            const userJson = await AsyncStorage.getItem("user");
            if (userJson) {
                const user = JSON.parse(userJson);
                // Use the rollnumber from the full user object
                setUserRollNumber(user.rollnumber);
            }
        };
        loadRollNumber();
    }, []);

    const formatPostedAt = (postedAt) => {
        if (!postedAt) return "Unknown time";

        const now = new Date();
        const postDate = new Date(postedAt);
        let diffInMilliseconds = now - postDate;
        if (diffInMilliseconds < 0) diffInMilliseconds = 0;

        const diffInMinutes = Math.floor(diffInMilliseconds / (1000 * 60));
        const diffInHours = Math.floor(diffInMinutes / 60);
        const diffInDays = Math.floor(diffInHours / 24);

        if (diffInMinutes < 1) return "Just now";
        if (diffInMinutes < 60)
            return `${diffInMinutes} minute${diffInMinutes > 1 ? "s" : ""} ago`;
        if (diffInHours < 24)
            return `${diffInHours} hour${diffInHours > 1 ? "s" : ""} ago`;
        return `${diffInDays} day${diffInDays > 1 ? "s" : ""} ago`;
    };

    const handleApplyPress = () => {
        if (job.link) {
            // Basic link validation before opening
            let url = job.link;
            if (!url.startsWith('http://') && !url.startsWith('https://')) {
                url = 'https://' + url;
            }
            Linking.openURL(url).catch(() =>
                Alert.alert("Error", "Failed to open application link.")
            );
        } else {
            Alert.alert("No Link", "This job does not have an application link.");
        }
    };

    const handleDelete = async () => {
        if (!userRollNumber) {
            Alert.alert("Error", "You must be logged in to delete posts.");
            return;
        }

        Alert.alert(
            "Confirm Delete",
            "Are you sure you want to delete this job?",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            const response = await fetch(
                                `${API_BASE_URL}/jobs/${job.id}`,
                                { 
                                    method: "DELETE",
                                    // CRITICAL SECURITY: Send Roll Number in a header for backend auth
                                    headers: {
                                        "X-Rollnumber": userRollNumber,
                                    },
                                }
                            );
                            
                            const data = await response.json(); 
                            
                            if (response.ok || response.status === 200) {
                                Alert.alert("Success", data.message || "Job deleted successfully.");
                                if (onJobDeleted) onJobDeleted(job.id); // Trigger UI refresh
                            } else if (response.status === 403) {
                                Alert.alert("Forbidden", "You are not authorized to delete this job.");
                            } else {
                                Alert.alert("Error", data.message || "Failed to delete job");
                            }
                        } catch (error) {
                            console.error(error);
                            Alert.alert("Error", "Network error or server connection failed.");
                        }
                    },
                },
            ]
        );
    };
    
    // ⭐ Determine if the current user owns the post
    const isOwner = userRollNumber && userRollNumber === job.posterRollNumber; 

    return (
        <Card style={styles.cardContainer}>
            <Card.Content>
                {/* Header: Company, Posted Time, and Poster Name */}
                <View style={styles.header}>
                    <Text style={styles.companyName}>
                        {job.company}
                    </Text>
                    <Text style={styles.postedTime}>
                        {formatPostedAt(job.postedAt)}
                    </Text>
                </View>

                {/* Job Title */}
                <Title style={styles.jobTitle}>
                    {job.title}
                </Title>

                {/* Location & Salary Block */}
                <View style={styles.detailsBlock}>
                    {/* Location */}
                    {job.location ? (
                        <View style={styles.detailItem}>
                            <MaterialCommunityIcons
                                name="map-marker-outline"
                                size={16}
                                color="#1976D2"
                            />
                            <Text style={styles.detailText}>{job.location}</Text>
                        </View>
                    ) : null}

                    {/* Salary */}
                    {job.salary ? (
                        <View style={styles.detailItem}>
                            <MaterialCommunityIcons name="currency-inr" size={16} color="#4CAF50" />
                            <Text style={styles.detailText}>{job.salary}</Text>
                        </View>
                    ) : null}
                </View>

                {/* Posted By */}
                <Text style={styles.postedByText}>
                    Posted by: <Text style={{fontWeight: '600'}}>{job.postedBy || "Anonymous"}</Text>
                </Text>

                {/* Buttons */}
                <View style={styles.buttonContainer}>
                    <Button
                        mode="contained"
                        style={styles.applyButton}
                        onPress={handleApplyPress}
                        icon="arrow-right"
                    >
                        Apply Now
                    </Button>

                    {/* Delete button visible only to poster */}
                    {isOwner && (
                        <Button
                            mode="outlined"
                            style={styles.deleteButton}
                            onPress={handleDelete}
                            textColor="#F44336"
                        >
                            Delete
                        </Button>
                    )}
                </View>
            </Card.Content>
        </Card>
    );
}

const styles = StyleSheet.create({
    cardContainer: {
        marginVertical: 10,
        marginHorizontal: 16,
        borderRadius: 12,
        elevation: 4,
        backgroundColor: '#fff',
    },
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start",
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
        paddingBottom: 8,
    },
    companyName: {
        fontWeight: "900",
        fontSize: 14,
        color: "#1976D2",
        textTransform: 'uppercase',
        flexShrink: 1,
    },
    postedTime: {
        color: "#999",
        fontSize: 12,
        marginLeft: 10,
        flexShrink: 0,
    },
    jobTitle: {
        fontSize: 20,
        fontWeight: "bold",
        marginTop: 8,
        color: "#333",
    },
    detailsBlock: {
        flexDirection: 'row',
        marginTop: 10,
        marginBottom: 8,
        gap: 15,
    },
    detailItem: {
        flexDirection: "row",
        alignItems: "center",
        // Using a light, less distracting color for icon/text
    },
    detailText: { 
        marginLeft: 4, 
        color: "#555",
        fontSize: 14,
        fontWeight: '500',
    },
    postedByText: {
        marginTop: 4,
        fontSize: 12,
        color: "#777",
    },
    buttonContainer: {
        flexDirection: "row",
        marginTop: 20,
        gap: 10,
    },
    applyButton: {
        borderRadius: 8,
        flex: 1,
        backgroundColor: '#1976D2',
    },
    deleteButton: {
        borderRadius: 8,
        flex: 1,
        borderColor: '#F44336',
    },
});