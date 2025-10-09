// Located at: app/_layout.jsx (Your Root Layout)

import { Stack } from 'expo-router';
import { Provider as PaperProvider } from 'react-native-paper'; 
import { StatusBar } from 'expo-status-bar';

export default function Layout() {
    return (
        <PaperProvider>
            {/* This StatusBar component controls the appearance of the device's status bar */}
            <StatusBar style="dark" /> 
            
            <Stack screenOptions={{
                headerTitle: "Career Hub",
                headerStyle: {
                    backgroundColor: "#dad4d4ff", // Light gray background
                },
                headerTintColor: "#000", // Makes header title and back button black
            }}>
                {/* Screen configurations remain the same */}
                <Stack.Screen name="index" options={{ headerShown: false }} /> 
                
                <Stack.Screen name="login" options={{ headerShown: false, presentation: 'modal' }} />
                <Stack.Screen name="signup" options={{ headerShown: false, presentation: 'modal' }} />
                
                <Stack.Screen name='(tab)' options={{ headerShown: false }} /> 
                
                <Stack.Screen 
                    name="Profile" 
                    options={{ 
                        headerShown: false,
                        presentation: 'modal' 
                    }} 
                />
                
                <Stack.Screen 
                    name="AdminDashboard" 
                    options={{ 
                        title: "Admin Dashboard",
                        headerStyle: { backgroundColor: '#1976D2' }, // Dark background
                        headerTintColor: '#fff', // White text for this specific screen
                        presentation: 'card' 
                    }} 
                />

                <Stack.Screen 
                    name="PostJobs" 
                    options={{ 
                        headerTitle:'',
                        title: "Post Job",
                        presentation: 'modal' 
                    }} 
                />
                <Stack.Screen 
                    name="PostGuidance" 
                    options={{ 
                        headerTitle:'',
                        title: "Post Guidance",
                        presentation: 'modal' 
                    }} 
                />
                
            </Stack>
        </PaperProvider>
    );
}

