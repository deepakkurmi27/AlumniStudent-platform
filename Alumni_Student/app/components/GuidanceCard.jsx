/*
 * NOTE: This is React Native code intended for an Expo project.
 * It is not compatible with the web-based preview environment, which will cause compilation errors.
 * Please copy this code into your local React Native project.
*/
import React from "react";
import { Text, View, StyleSheet, TouchableOpacity, Alert } from "react-native";
import { Card, Button, Title, Paragraph } from "react-native-paper";
import { router } from "expo-router";

export default function GuidanceCard({ guidance, currentUser, onDelete }) {
    
    const formatPostedAt = (postedAt) => {
        if (!postedAt) return "Unknown time";
        const now = new Date();
        const postDate = new Date(postedAt);
        const diff = Math.floor((now - postDate) / (1000 * 60));

        if (diff < 1) return "Just now";
        if (diff < 60) return `${diff} minute${diff > 1 ? "s" : ""} ago`;
        if (diff < 1440) return `${Math.floor(diff / 60)} hour${Math.floor(diff / 60) > 1 ? "s" : ""} ago`;
        return `${Math.floor(diff / 1440)} day${Math.floor(diff / 1440) > 1 ? "s" : ""} ago`;
    };

    const isOwner = guidance.postedBy === currentUser;

    const handleAuthorClick = () => {
        const rollnumber = guidance.posterRollNumber;
        
        if (rollnumber) {
             router.push({
                 pathname: "../ViewProfile", // Adjust this path to your profile screen
                 params: { externalRollNumber: rollnumber }
             });
        } else {
            console.warn("Roll Number not found for poster:", guidance.postedBy);
            // Use native Alert for user feedback in React Native
            Alert.alert("Error", "Could not retrieve the author's profile information.");
        }
    };

    return (
        <Card style={styles.cardContainer}>
            <Card.Content>
                {/* Header: Title and Posted Time */}
                <View style={styles.header}>
                    <Title style={styles.guidanceTitle} numberOfLines={2}>{guidance.title}</Title>
                    <Text style={styles.postedTime}>
                        {formatPostedAt(guidance.postedAt)}
                    </Text>
                </View>

                {/* Content/Body */}
                <Paragraph style={styles.guidanceContent} numberOfLines={3}>
                    {guidance.content}
                </Paragraph>

                {/* --- CORRECTED REACT NATIVE FOOTER --- */}
                <View style={styles.footer}>
                    {/* Posted By Block - This container will now shrink if needed */}
                    <View style={styles.postedByContainer}>
                        <Text style={styles.staticText}>Posted by: </Text>
                        
                        {/* The TouchableOpacity is now a direct child and can be controlled with flex styles */}
                        <TouchableOpacity onPress={handleAuthorClick} style={styles.authorTouchable}>
                            <Text style={styles.authorName} numberOfLines={1}>
                                {guidance.postedBy || "Unknown"}
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {/* Delete Button (Owner Only) - This will now remain fully visible */}
                    {isOwner && (
                        <Button
                            mode="outlined"
                            onPress={() => onDelete(guidance.id)}
                            style={styles.deleteButtonVisible}
                            labelStyle={styles.deleteButtonLabel}
                            textColor="#F44336"
                            icon="delete-outline"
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
        marginHorizontal: 8,
        marginVertical: 8,
        borderRadius: 10,
        elevation: 3, 
        backgroundColor: '#fff',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        paddingBottom: 8,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
        marginBottom: 8,
    },
    guidanceTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1976D2', 
        flex: 1, // Allow title to take up space and wrap
        marginRight: 8,
    },
    postedTime: {
        fontSize: 12,
        color: '#999',
        paddingTop: 5, // Align with title text
    },
    guidanceContent: {
        fontSize: 14,
        color: '#333',
        lineHeight: 20,
        marginBottom: 10,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 5,
    },
    postedByContainer: {
        flex: 1, // Key change: takes available space, but also shrinks.
        flexDirection: 'row',
        alignItems: 'center',
        marginRight: 8, // Adds a small gap before the delete button.
    },
    staticText: {
        fontSize: 13,
        color: '#777', 
        marginRight: 4, // Space between "Posted by:" and the name.
    },
    authorTouchable: {
        flexShrink: 1, // Allows the clickable name area to shrink.
    },
    authorName: {
        fontWeight: '900',
        color: '#1976D2',
        fontSize: 13,
    },
    deleteButtonVisible: {
        borderColor: '#F44336',
        flexShrink: 0, // Ensures the button does not shrink.
        justifyContent: 'center',
        minHeight: 38, // Ensure a minimum height for easier tapping
    },
    deleteButtonLabel: {
      fontSize: 14, // Larger font for the delete button
    }
});

