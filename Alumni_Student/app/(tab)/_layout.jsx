// Located at: app/(tab)/_layout.jsx (Your Tabs Group Layout)

import { Tabs, router } from "expo-router";
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { Avatar } from 'react-native-paper'; 
import { TouchableOpacity, View, StyleSheet, Image, Text } from 'react-native'; 
import React, { useState, useEffect } from 'react'; 
import AsyncStorage from '@react-native-async-storage/async-storage'; 

// --- Logo Header Components (omitted for brevity) ---
const LogoImage = require('../../assets/images/SISTec_Logo.webp'); 

const LogoHeader = () => (
    <View style={styles.logoContainer}> 
        <Image source={LogoImage} style={styles.logo} resizeMode="contain" />
        <Text style={styles.institutionText}>Sagar Group of Institutions</Text>
    </View>
);

const HeaderRight = () => {
    // ... (Avatar logic remains the same)
    const [userInitial, setUserInitial] = useState('?');
    const [isAdmin, setIsAdmin] = useState(false);
    
    useEffect(() => {
        const fetchUserData = async () => {
            try {
                const userJson = await AsyncStorage.getItem("user");
                if (userJson) {
                    const user = JSON.parse(userJson);
                    if (user.name) { setUserInitial(user.name.charAt(0).toUpperCase()); }
                    if (user.role === 'admin') { setIsAdmin(true); }
                    return;
                }
                setUserInitial('U'); 
            } catch (error) {
                console.error("Failed to load user data for avatar:", error);
                setUserInitial('E'); 
            }
        };
        fetchUserData();
    }, []); 

    const handlePress = () => {
        if (isAdmin) {
            router.push("/AdminDashboard"); 
        } else {
            router.push("/Profile");
        }
    };

    return (
        <TouchableOpacity onPress={handlePress} style={styles.headerAvatarContainer}> 
            <Avatar.Text 
                size={34} 
                label={userInitial} 
                style={[styles.headerAvatar, isAdmin && { backgroundColor: '#FF0000' }]} 
            />
        </TouchableOpacity>
    );
};
// -----------------------------------------------------------------------------------

const Layout = () => {
    return (
        <>
        <StatusBar style="dark" /> 
        <Tabs screenOptions={{
            // Global Header: Only for the Home screen (where it's not explicitly overridden)
            headerShown: true, 
            tabBarActiveTintColor: '#1976D2', 
            tabBarInactiveTintColor: '#666', 
            headerStyle: {
                backgroundColor: "#fff", // Default White Header
            },
            headerTintColor: "#000", // Default Black Text/Icon color
            headerTitleAlign: 'left', 
            
            // These global components will only show on screens that don't override them
            headerTitle: () => <LogoHeader />,
            headerRight: () => <HeaderRight />,
            
            headerTitleStyle: {
                fontWeight: 'bold',
            }
        }}>
            
            <Tabs.Screen 
                name="index" 
                options={{ 
                    title: "Home",
                    tabBarIcon: ({ color, size }) => (<Ionicons name="home" color={color} size={size} />),
                    // Home screen uses the global header components
                }} 
            />
            
            {/* ⭐ CRITICAL FIX: Hide the global header for these screens so their internal Stack can take over */}
            <Tabs.Screen 
                name="Jobs" 
                options={{ 
                    title: "Jobs", 
                    tabBarIcon: ({ color, size }) => (<Ionicons name="briefcase" color={color} size={size} />), 
                    headerShown: false, // Hide global header
                }} 
            />
            <Tabs.Screen name="Guidance" options={{ title: 'Guidance', tabBarIcon: ({ color, size }) => (<Ionicons name="bulb" color={color} size={size} />), headerShown: false, }} />
            <Tabs.Screen name="Events" options={{ title: 'Events', tabBarIcon: ({ color, size }) => (<Ionicons name="calendar" color={color} size={size} />), headerShown: false, }} />
            <Tabs.Screen name="People" options={{ title: "Alumni", tabBarIcon: ({ color, size }) => (<Ionicons name="people" color={color} size={size} />), headerShown: false, }} />
            
        </Tabs>
        </>
    );
}

// Global Styles definition
const styles = StyleSheet.create({
    // --- Logo Styles ---
    logoContainer: {
        flexDirection: 'row', 
        alignItems: 'center', 
        justifyContent: 'flex-start',
        marginLeft: -20, 
    },
    logo: {
        width: 80, 
        height: 60, 
        marginRight: 8, 
    },
    institutionText: {
        fontSize: 16, 
        fontWeight: 'bold',
        color: '#000', 
    },
    // --- Avatar Styles ---
    headerAvatarContainer: { paddingRight: 10, },
    headerAvatar: { backgroundColor: '#4CAF50', },
});

export default Layout;