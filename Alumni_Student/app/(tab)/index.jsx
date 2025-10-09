// Located at: app/(tab)/index.jsx (Home Screen)

import { router } from "expo-router"; 
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons'; 
import API_BASE_URL from "../../config/api.jsx"; 
import AsyncStorage from '@react-native-async-storage/async-storage'; 

// --- CONSTANTS & Components ---
const QuickAccessItems = [
    { name: 'Jobs', icon: 'briefcase', color: '#1976D2', route: '/Jobs' },
    { name: 'Guidance', icon: 'lightbulb-on', color: '#4CAF50', route: '/Guidance' },
    { name: 'Events', icon: 'calendar', color: '#FF9800', route: '/Events' },
    { name: 'People', icon: 'account-group', color: '#9C27B0', route: '/People' },
];

const QuickAccessButton = ({ item }) => (
    <TouchableOpacity style={styles.quickAccessItem} onPress={() => router.push(item.route)}>
        <MaterialCommunityIcons name={item.icon} size={30} color={item.color} />
        <Text style={styles.quickAccessText}>{item.name}</Text>
    </TouchableOpacity>
);

const FeaturedCard = ({ type, title, subtitle, route, accentColor }) => (
    <TouchableOpacity 
        style={[styles.card, { borderLeftColor: accentColor || '#1976D2' }]} 
        onPress={() => router.push(route)}
    >
        <Text style={[styles.cardType, { color: accentColor || '#1976D2' }]}>{type}</Text>
        <Text style={styles.cardTitle}>{title}</Text>
        <Text style={styles.cardSubtitle}>{subtitle}</Text>
    </TouchableOpacity>
);

const index = () => {
    const [latestJob, setLatestJob] = useState(null);
    const [latestGuidance, setLatestGuidance] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isAdmin, setIsAdmin] = useState(false); 

    const checkAdminAndRedirect = async () => {
        try {
            const userJson = await AsyncStorage.getItem("user");
            if (userJson) {
                const user = JSON.parse(userJson);
                
                if (user.role === 'admin') {
                    setIsAdmin(true);
                    setLoading(false); 
                    // CRITICAL: Redirect admin user immediately
                    router.replace("/AdminDashboard"); 
                    return true;
                }
            }
        } catch (error) {
            console.error("Failed to check admin status on load:", error);
        }
        return false;
    };


    const fetchData = async () => {
        setLoading(true);

        if (await checkAdminAndRedirect()) {
            return;
        }

        let jobData = null;
        let guidanceData = null;

        // Fetch Latest Job (Backend is filtered for approved posts)
        try {
            const jobResponse = await fetch(`${API_BASE_URL}/jobs`);
            const jobs = await jobResponse.json();
            jobData = jobs.reverse()[0]; 
        } catch (error) {
            console.error("Failed to fetch latest job:", error);
        }

        // Fetch Latest Guidance Post (Backend is filtered for approved posts)
        try {
            const guidanceResponse = await fetch(`${API_BASE_URL}/guidance`);
            const guidancePosts = await guidanceResponse.json();
            guidanceData = guidancePosts.reverse()[0];
        } catch (error) {
            console.error("Failed to fetch latest guidance:", error);
        }

        setLatestJob(jobData);
        setLatestGuidance(guidanceData);
        setLoading(false);
    };

    useEffect(() => {
        fetchData();
    }, []);

    if (loading || isAdmin) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#1976D2" />
                <Text style={styles.loadingText}>Loading content...</Text>
            </View>
        );
    }
    
    const featuredItems = [];
    if (latestJob) {
        featuredItems.push({
            type: 'Latest Job',
            title: latestJob.title || 'New Job Posting',
            subtitle: latestJob.company || latestJob.location || 'See details',
            route: '/Jobs',
            accentColor: '#1976D2',
        });
    }
    if (latestGuidance) {
        featuredItems.push({
            type: 'Top Guidance',
            title: latestGuidance.title || 'New Guidance Post',
            subtitle: latestGuidance.author || 'Read the advice',
            route: '/Guidance',
            accentColor: '#4CAF50',
        });
    }

    return (
        <View style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollContent}>
                
                {/* 1. Welcome Header */}
                {/* ⭐ MODIFIED: Added style={styles.headerTextModified} for top margin */}
                <Text style={styles.headerTextModified}>Welcome Back!</Text>
                
                {/* ⭐ MODIFIED: Updated Subtitle Text */}
                <Text style={styles.subHeaderText}>Alumni Student Interconnection Platform</Text>
                
                {/* 2. Quick Access Buttons */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Quick Access</Text>
                    <View style={styles.quickAccessRow}>
                        {QuickAccessItems.map(item => (
                            <QuickAccessButton key={item.name} item={item} />
                        ))}
                    </View>
                </View>

                {/* 3. Dynamic Featured Content */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Latest & Featured</Text>
                    {featuredItems.length > 0 ? (
                        <View style={styles.featuredGrid}>
                            {featuredItems.map((item, index) => (
                                <FeaturedCard key={index} {...item} />
                            ))}
                        </View>
                    ) : (
                        <Text style={styles.emptyText}>No content available yet.</Text>
                    )}
                </View>

            </ScrollView>
        </View>
    );
};

// Define your styles
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff',
    },
    loadingText: {
        marginTop: 10,
        fontSize: 16,
        color: '#666',
    },
    scrollContent: {
        padding: 20,
        paddingTop: 0, 
    },
    // ⭐ NEW STYLE: Added top margin for the main greeting
    headerTextModified: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#333',
        marginTop: 15, 
    },
    headerText: { // Keeping the old name just in case it was used elsewhere, but renamed to Modified above
        fontSize: 28,
        fontWeight: 'bold',
        color: '#333',
    },
    subHeaderText: {
        fontSize: 16,
        color: '#666',
        marginBottom: 20,
    },
    section: {
        marginBottom: 30,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#444',
        marginBottom: 15,
    },
    quickAccessRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 10,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 1,
    },
    quickAccessItem: {
        alignItems: 'center',
        padding: 8,
        width: '25%',
    },
    quickAccessText: {
        marginTop: 5,
        fontSize: 12,
        fontWeight: '600',
        color: '#333',
        textAlign: 'center',
    },
    featuredGrid: {
        flexDirection: 'column', 
    },
    card: {
        width: '100%',
        backgroundColor: '#fff',
        padding: 15,
        borderRadius: 8,
        marginBottom: 15,
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 3,
        borderLeftWidth: 5,
    },
    cardType: {
        fontSize: 12,
        fontWeight: 'bold',
        marginBottom: 5,
    },
    cardTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#333',
        marginBottom: 5,
    },
    cardSubtitle: {
        fontSize: 14,
        color: '#666',
    },
    emptyText: {
        textAlign: 'center',
        color: '#999',
        marginTop: 10,
    },
});

export default index;