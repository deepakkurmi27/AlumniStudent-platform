//import liraries
import { useFocusEffect } from '@react-navigation/native';
import { router } from "expo-router"; // Ensure router is imported
import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, ActivityIndicator, TouchableOpacity } from 'react-native'; // Import TouchableOpacity
import { Searchbar, Card, Title, Paragraph } from 'react-native-paper'; 
import API_BASE_URL from "../../config/api"; 

// Helper function to determine user status (remains the same)
const getRoleStatus = (graduationYear) => {
    const currentYear = new Date().getFullYear();
    const gradYear = parseInt(graduationYear, 10);
    if (currentYear > gradYear) {
        return 'Alumni';
    } else {
        return 'Student';
    }
};

// ⭐ NEW: Handle navigation to view the selected user's profile
const handleViewProfile = (rollnumber) => {
    // We navigate to a new screen (ViewProfile) and pass the rollnumber as a search parameter.
    router.push({
        pathname: "../ViewProfile", 
        params: { rollnumber: rollnumber }
    });
};

// --- Component for individual user in the list --- 
const UserCard = ({ user }) => {
    const status = getRoleStatus(user.graduationYear);
    const subtitleText = `${status} - ${user.branch}`;

    return (
        // ⭐ CRITICAL: Wrap the Card in a TouchableOpacity or use Card's ripple effect 
        // and attach the handler
        <Card 
            style={styles.userCard}
            onPress={() => handleViewProfile(user.rollnumber)} // Attach the handler here
        >
            <Card.Content>
                <Title style={styles.userName}>{user.name}</Title>
                <Paragraph style={styles.userSubtitle}>{subtitleText}</Paragraph>
                <Text style={styles.detailText}>Roll No: {user.rollnumber}</Text>
                {/* Assuming user.experience is now available from your API: */}
                <Text style={styles.detailText}>Email: {user.email}</Text> 
            </Card.Content>
        </Card>
    );
};


// create a component
const People = () => {
    // ... (rest of the component logic remains the same)
    const [masterUsers, setMasterUsers] = useState([]); 
    const [filteredUsers, setFilteredUsers] = useState([]); 
    const [searchQuery, setSearchQuery] = useState(''); 
    const [loading, setLoading] = useState(true);

    const fetchUsers = async () => {
        setLoading(true);
        try {
            // Note: Updated endpoint path to match your controller (if you use /api/users)
            const response = await fetch(`${API_BASE_URL}/users`); 
            const data = await response.json();
            
            if (Array.isArray(data)) {
                
                const sortedData = data.sort((a, b) => {
                    const nameA = a.name ? a.name.toUpperCase() : '';
                    const nameB = b.name ? b.name.toUpperCase() : '';
                    
                    if (nameA < nameB) {
                        return -1;
                    }
                    if (nameA > nameB) {
                        return 1;
                    }
                    return 0; 
                });

                setMasterUsers(sortedData);
                setFilteredUsers(sortedData); 
            } else {
                console.error("API response is not an array:", data);
                setMasterUsers([]);
                setFilteredUsers([]);
            }
        } catch (error) {
            console.error("Failed to fetch users:", error);
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        React.useCallback(() => {
            fetchUsers();
        }, [])
    );
    
    const handleSearch = (query) => {
        setSearchQuery(query);

        if (query === '') {
            setFilteredUsers(masterUsers);
        } else {
            const lowerCaseQuery = query.toLowerCase();
            const newData = masterUsers.filter(item => {
                const name = item.name ? item.name.toLowerCase() : '';
                const rollnumber = item.rollnumber ? item.rollnumber.toLowerCase() : '';
                const branch = item.branch ? item.branch.toLowerCase() : '';

                return (
                    name.includes(lowerCaseQuery) ||
                    rollnumber.includes(lowerCaseQuery) ||
                    branch.includes(lowerCaseQuery)
                );
            });
            setFilteredUsers(newData);
        }
    };

    if (loading) {
        return (
            <SafeAreaView style={[styles.container, styles.center]}>
                <ActivityIndicator size="large" color="#1976D2" />
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            {/* 1. Search Bar at the top */}
            <Searchbar
                placeholder="Search by name, roll no, or branch"
                onChangeText={handleSearch}
                value={searchQuery}
                style={styles.searchBar}
            />

            {/* 2. User List */}
            {filteredUsers.length === 0 ? (
                <Text style={styles.emptyText}>
                    {searchQuery ? `No matching people found for "${searchQuery}"` : 'No users available.'}
                </Text>
            ) : (
                <FlatList
                    data={filteredUsers}
                    keyExtractor={(item) => item.id ? item.id.toString() : item.rollnumber} 
                    renderItem={({ item }) => <UserCard user={item} />}
                    contentContainerStyle={styles.listContent}
                />
            )}
        </SafeAreaView>
    );
};

// define your styles (remains the same)
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5', 
    },
    center: { 
        justifyContent: 'center', 
        alignItems: 'center' 
    },
    searchBar: {
        marginTop: 30,
        margin: 10,
        elevation: 2, 
        shadowColor: '#000', 
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 1,
    },
    listContent: {
        paddingHorizontal: 10,
        paddingBottom: 20, 
    },
    userCard: {
        marginVertical: 8,
        borderRadius: 8,
        elevation: 1,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 1,
        backgroundColor: '#fff',
    },
    userName: {
        fontSize: 18, 
        fontWeight: 'bold',
        color: '#333',
    },
    userSubtitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#1976D2', 
        marginTop: 2,
        marginBottom: 4,
    },
    detailText: {
        fontSize: 12,
        color: '#666',
    },
    emptyText: {
        textAlign: 'center',
        marginTop: 50,
        fontSize: 16,
        color: '#888',
    }
});

export default People;