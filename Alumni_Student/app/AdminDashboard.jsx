// Located at: app/AdminDashboard.jsx

import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { Card, Title, Paragraph, Button, Divider } from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import API_BASE_URL from "../config/api"; 
import AsyncStorage from '@react-native-async-storage/async-storage'; 
import { router } from 'expo-router';

// --- Component for individual Pending Post (omitted for brevity) ---
const PendingPostCard = ({ post, onApprove, onDelete }) => (
    <Card style={styles.card}>
        <Card.Content>
            <View style={styles.cardHeader}>
                <Title style={styles.cardTitle}>{post.title}</Title>
                <Text style={styles.cardType}>
                    {post.type} - {post.authorOrCompany}
                </Text>
            </View>
            
            {post.type === 'User' && (
                <View style={styles.authDetailsContainer}>
                    <Text style={styles.authDetail}>
                        Email: {post.description || 'N/A'}
                    </Text>
                    <Text style={styles.authDetail}>
                        Roll No: {post.rollnumber || 'N/A'} 
                    </Text>
                    <Text style={styles.authDetail}>
                        Branch: {post.branch ? post.branch.toUpperCase() : 'N/A'}
                    </Text>
                    <Text style={styles.authDetail}>
                        Grad Year: {post.graduationYear || 'N/A'}
                    </Text>
                </View>
            )}

            {post.type !== 'User' && (
                <Paragraph style={styles.cardSubtitle}>
                    {post.description ? post.description.substring(0, 100) + '...' : 'No description'}
                </Paragraph>
            )}
        </Card.Content>
        <Card.Actions>
            <Button 
                mode="contained" 
                onPress={() => onApprove(post.id, post.type)}
                style={styles.approveButton}
            >
                Approve
            </Button>
            <Button 
                mode="outlined" 
                onPress={() => onDelete(post.id, post.type)}
                style={styles.deleteButton}
            >
                Reject
            </Button>
        </Card.Actions>
    </Card>
);

// --- Main Admin Dashboard Component ---
const AdminDashboard = () => {
    const [pendingPosts, setPendingPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isAdmin, setIsAdmin] = useState(false); 

    const checkAdminStatus = async () => {
        // ... (checkAdminStatus logic remains the same)
        try {
            const userJson = await AsyncStorage.getItem("user");
            if (userJson) {
                const user = JSON.parse(userJson);
                if (user.role === 'admin') { 
                    setIsAdmin(true);
                    return true;
                }
            }
            setIsAdmin(false);
            return false;
        } catch (error) {
            console.error("Failed to check admin status:", error);
            setIsAdmin(false);
            return false;
        }
    };

    const fetchPendingPosts = async () => {
        setLoading(true);
        if (!(await checkAdminStatus())) {
             setLoading(false);
             return; 
        }

        try {
            const response = await fetch(`${API_BASE_URL}/admin/pending-posts`); 
            const data = await response.json();
            
            // ⭐ CRITICAL MODIFICATION: Sort the data by ID descending (newest first)
            const sortedData = data.sort((a, b) => b.id - a.id);
            
            setPendingPosts(sortedData); 
        } catch (error) {
            console.error("Failed to fetch pending posts:", error);
            Alert.alert("Error", "Could not load pending posts. Check API connection.");
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (id, type) => {
        // ... (handleApprove logic remains the same)
        try {
            const endpoint = `${API_BASE_URL}/admin/approve/${type.toLowerCase()}/${id}`;

            const response = await fetch(endpoint, {
                method: 'PUT',
            });

            if (response.ok) {
                const message = type === 'User' ? `${type} approved! They can now log in.` : `${type} approved! It is now live.`;
                Alert.alert("Success", message);
                fetchPendingPosts(); 
            } else {
                Alert.alert("Error", `Failed to approve ${type}. Status: ${response.status}`);
            }
        } catch (error) {
            console.error("Approval error:", error);
            Alert.alert("Error", `Network error while approving ${type}.`);
        }
    };

    const handleDelete = async (id, type) => {
        // ... (handleDelete logic remains the same)
         Alert.alert("Confirm Rejection", `Are you sure you want to reject and delete this ${type}?`, [
             { text: "Cancel", style: "cancel" },
             { text: "Reject", style: 'destructive', onPress: async () => {
                 try {
                     const endpoint = `${API_BASE_URL}/admin/reject/${type.toLowerCase()}/${id}`;
                     const response = await fetch(endpoint, { method: 'DELETE' });

                     if (response.ok) {
                         Alert.alert("Success", `${type} rejected and deleted.`);
                         fetchPendingPosts(); 
                     } else {
                         Alert.alert("Error", `Failed to reject ${type}. Status: ${response.status}`);
                     }
                 } catch (error) {
                     Alert.alert("Error", `Network error during rejection of ${type}.`);
                 }
             }}
         ]);
    };

    useFocusEffect(
        React.useCallback(() => {
            fetchPendingPosts();
        }, [])
    );
    
    // ... (rendering logic remains the same)
    if (loading) {
        return (
            <SafeAreaView style={[styles.container, styles.center]}>
                <ActivityIndicator size="large" color="#1976D2" />
            </SafeAreaView>
        );
    }
    
    if (!isAdmin) {
        return (
            <SafeAreaView style={[styles.container, styles.center]}>
                <Text style={styles.errorText}>Access Denied. Admin privileges required.</Text>
                <Button onPress={() => router.replace('/(tab)')} style={{marginTop: 20}}>Go to Home</Button>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollContent}>
                <Text style={styles.header}>Admin Dashboard</Text>
                <Text style={styles.subHeader}>Pending Posts for Review ({pendingPosts.length})</Text>
                <Divider style={styles.divider} />

                {pendingPosts.length === 0 ? (
                    <Text style={styles.emptyText}>No posts are currently pending review. 🎉</Text>
                ) : (
                    pendingPosts.map(post => (
                        <PendingPostCard 
                            key={`${post.type}-${post.id}`}
                            post={post}
                            onApprove={handleApprove}
                            onDelete={handleDelete}
                        />
                    ))
                )}
            </ScrollView>
        </SafeAreaView>
    );
};

// Define styles (omitted for brevity)
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    center: { 
        justifyContent: 'center', 
        alignItems: 'center' 
    },
    scrollContent: { padding: 15, },
    header: { fontSize: 24, fontWeight: 'bold', marginBottom: 5, color: '#333', },
    subHeader: { fontSize: 16, color: '#666', marginBottom: 15, },
    divider: { marginBottom: 20, height: 1, backgroundColor: '#ccc', },
    card: { marginBottom: 15, borderRadius: 8, elevation: 2, },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 5, },
    cardTitle: { fontSize: 18, fontWeight: 'bold', flexShrink: 1, marginRight: 10, },
    cardType: { fontSize: 12, fontWeight: '700', color: '#9C27B0', },
    cardSubtitle: { fontSize: 14, color: '#666', },
    authDetailsContainer: {
        marginTop: 5,
        marginBottom: 10,
        padding: 8,
        backgroundColor: '#fff3e0',
        borderRadius: 4,
        borderLeftWidth: 3,
        borderColor: '#FF9800',
    },
    authDetail: {
        fontSize: 14,
        color: '#333',
        lineHeight: 20,
        fontWeight: '500',
    },
    approveButton: { backgroundColor: '#4CAF50', },
    deleteButton: { borderColor: '#F44336', marginLeft: 8, },
    emptyText: { textAlign: 'center', marginTop: 50, fontSize: 16, color: '#888', },
    errorText: { fontSize: 18, color: '#F44336', fontWeight: 'bold', }
});

export default AdminDashboard;