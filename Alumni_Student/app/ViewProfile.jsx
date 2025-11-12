// 📍 Located at: app/ResponsiveViewProfile.jsx
import React, { useState } from "react";
import { 
    View, Text, StyleSheet, ScrollView, // --- MODIFIED: Removed SafeAreaView ---
    ActivityIndicator, Alert, TouchableOpacity,
    useWindowDimensions // --- NEW: Import for responsiveness ---
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { Stack, router, useLocalSearchParams } from "expo-router";
import { Card, Title, Paragraph, Avatar, Divider, Chip, List, Button } from "react-native-paper"; 
import { Ionicons } from "@expo/vector-icons";
// --- NEW: Import to get notch/status bar height ---
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import API_BASE_URL from "../config/api";

// --- Initial Placeholder User ---
const INITIAL_USER_STATE = {
    name: "Loading...",
    rollnumber: "",
    branch: "",
    graduationYear: "",
    skills: "",
    experiences: [],
};

// --- Helper: Determine User Role (Student / Alumni) ---
const getRoleStatus = (graduationYear) => {
    const currentYear = new Date().getFullYear();
    const gradYear = parseInt(graduationYear, 10);
    if (!gradYear) return "Student";
    return currentYear > gradYear ? "Alumni" : "Student";
};

// --- MODIFIED: UserHeader component ---
// Now takes `avatarSize` and `titleSize` as props
const UserHeader = React.memo(({ user, userStatus, handleChatPress, avatarSize, titleSize }) => (
    <View style={styles.headerCard}>
        <View style={styles.headerContent}>
            <Avatar.Text
                size={avatarSize} // --- MODIFIED: Dynamic size ---
                label={user.name ? user.name.charAt(0) : "?"}
                style={[
                    styles.profileAvatar,
                    { backgroundColor: userStatus === "Alumni" ? "#FF9800" : "#4CAF50" },
                ]}
            />
            <Title style={[styles.profileTitle, { fontSize: titleSize }]}>{user.name || "User Profile"}</Title>
            
            <Paragraph style={styles.profileStatus}>{userStatus} </Paragraph>
            <Button
                mode="contained-tonal"
                icon="message-reply-text"
                onPress={handleChatPress}
                style={styles.chatButton}
                labelStyle={styles.chatButtonLabel}
            >
                Chat
            </Button>
        </View>
    </View>
));

// --- Reusable Component for Profile Details ---
const ProfileDetail = ({ label, value }) => (
    <>
        <Text style={styles.detailLabel}>{label}</Text>
        <Text style={styles.detailValue}>{value || "N/A"}</Text>
        <Divider style={styles.divider} />
    </>
);


const ViewProfile = () => {
    const params = useLocalSearchParams();
    const targetRollNumber = params.rollnumber || params.externalRollNumber;

    const [user, setUser] = useState(INITIAL_USER_STATE);
    const [experiences, setExperiences] = useState([]); 
    const [loading, setLoading] = useState(true);

    // --- NEW: Get screen dimensions and safe area insets ---
    const { width, height } = useWindowDimensions();
    const insets = useSafeAreaInsets(); // Gets { top, bottom, left, right }

    // --- NEW: Calculate dynamic sizes ---
    const isTablet = width > 768;
    const avatarSize = width * 0.22; // 22% of screen width
    const titleSize = width * 0.07; // 7% of screen width
    // Dynamic margin to pull card up, based on avatar size
    const cardMarginTop = (avatarSize / 2) * -1; 
    // Dynamic header padding
    const headerPaddingTop = insets.top > 0 ? insets.top : 20; // Use inset, fallback to 20

    const userStatus = getRoleStatus(user.graduationYear);
    const displayBranch = user.branch ? user.branch.toUpperCase() : "N/A";

    // --- Fetch User Profile ---
    const fetchTargetUser = async () => {
        // ... (fetch logic is unchanged)
        setLoading(true);
        if (!targetRollNumber) {
            Alert.alert("Error", "User ID not found.");
            setLoading(false);
            return;
        }
        try {
            const response = await fetch(`${API_BASE_URL}/profile`, { 
                headers: { "X-Rollnumber": targetRollNumber },
            });
            if (response.status === 404) {
                Alert.alert("Error", "Profile not found.");
                setUser(INITIAL_USER_STATE);
                return;
            }
            if (!response.ok) throw new Error(`Failed to fetch: ${response.status}`);
            const data = await response.json();
            setUser(data);
            setExperiences(data.experiences || []); 
        } catch (error) {
            console.error("Failed to fetch user profile:", error);
            Alert.alert("Network Error", "Could not load profile data.");
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        React.useCallback(() => {
            fetchTargetUser();
        }, [targetRollNumber])
    );

    const handleChatPress = () => {
        // ... (chat logic is unchanged)
        if (!user.rollnumber) {
            Alert.alert("Error", "Cannot start chat, user ID is missing.");
            return;
        }
        router.push({
            pathname: '/chat',
            params: { 
                recipientRollNumber: user.rollnumber,
                recipientName: user.name 
            }
        });
    };

    // --- Profile Detail View ---
    const ViewMode = () => {
        const renderSkills = () => {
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

        return (
            <View style={styles.detailsContainer}>
                <ProfileDetail label="Email" value={user.email} />
                <ProfileDetail label="Roll Number" value={user.rollnumber} />
                <ProfileDetail label="Branch" value={displayBranch} />
                <ProfileDetail label="Graduation Year" value={user.graduationYear} />
                <Text style={styles.detailLabel}>Skills</Text>
                {renderSkills()}
                <Divider style={styles.divider} />
            </View>
        );
    };

    // --- Read-only Experience Component ---
    const UserExperienceView = ({ experiences }) => (
        <List.Section>
          <List.Subheader style={styles.expListHeader}>Work History</List.Subheader>
          {experiences.length === 0 ? (
              <Text style={styles.emptyText}>No work experience added yet.</Text>
          ) : (
              experiences.map((exp) => (
                  <List.Item
                      key={exp.id}
                      title={exp.role}
                      description={`${exp.company} • ${exp.duration}`}
                      titleStyle={styles.expTitle}
                      descriptionStyle={styles.expDescription}
                      left={() => <List.Icon icon="briefcase" color="#1976D2" />}
                  />
              ))
          )}
        </List.Section>
    );

    // --- Loading State ---
    if (loading) {
        return (
            // --- MODIFIED: Use View instead of SafeAreaView ---
            <View style={[styles.container, styles.center]}>
                <ActivityIndicator size="large" color="#1976D2" />
            </View>
        );
    }

    return (
        // --- MODIFIED: Use View instead of SafeAreaView ---
        <View style={styles.container}>
            <Stack.Screen options={{ headerShown: false }} />

            {/* --- MODIFIED: Custom Header Bar with dynamic padding --- */}
            <View style={[styles.customHeader, { paddingTop: headerPaddingTop }]}>
                <TouchableOpacity onPress={() => router.back()} style={styles.closeButton}>
                    <Ionicons name="close" size={width * 0.07} color="#fff" />
                </TouchableOpacity>
                <Text style={[styles.customHeaderTitle, { paddingTop: headerPaddingTop + 5 }]}>User Profile</Text>
                <View style={{ width: width * 0.07 }} />
            </View>

            {/* Main Scroll Content */}
            <ScrollView contentContainerStyle={styles.scrollContent}>
                <UserHeader 
                    user={user} 
                    userStatus={userStatus} 
                    handleChatPress={handleChatPress} 
                    avatarSize={avatarSize}
                    titleSize={titleSize}
                />
                
                {/* --- MODIFIED: Card with dynamic margin --- */}
                <Card style={[styles.detailCard, { marginTop: cardMarginTop }]}>
                    <Card.Content>
                        <ViewMode />
                    </Card.Content>
                </Card>

                <Card style={styles.experienceCard}>
                    <Card.Content>
                        <UserExperienceView experiences={experiences} />
                    </Card.Content>
                </Card>
            </ScrollView>
        </View>
    );
};

// --- STYLES ---
// --- MODIFIED: Styles are now more flexible ---
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#f5f5f5",
    },
    center: {
        justifyContent: "center",
        alignItems: "center",
    },
    scrollContent: {
        paddingBottom: 40,
    },
    customHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 15,
        // paddingTop: 45, // REMOVED: Handled dynamically
        paddingBottom: 15,
        backgroundColor: "#1976D2",
    },
    customHeaderTitle: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#fff",
        position: "absolute",
        width: "100%",
        textAlign: "center",
        // paddingTop: 50, // REMOVED: Handled dynamically
    },
    closeButton: {
        zIndex: 11,
    },
    headerCard: {
        backgroundColor: "#1976D2",
        paddingBottom: 40,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
        elevation: 8,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 5,
        marginBottom: 20,
        marginTop: -60, // REMOVED: Handled dynamically
    },
    headerContent: {
        alignItems: "center",
        paddingVertical: 20,
        paddingTop: 70, // This can stay, it's padding *within* the blue area
    },
    profileAvatar: {
        marginBottom: 10,
        borderWidth: 3,
        borderColor: "#fff",
    },
    profileTitle: {
        // fontSize: 26, // REMOVED: Handled dynamically
        fontWeight: "900",
        color: "#fff",
        marginTop: 5,
    },
    profileStatus: {
        fontSize: 16,
        color: "#E0E0E0",
    },
    chatButton: {
        borderRadius: 20,
        marginTop: 10,
        paddingHorizontal: 15,
    },
    chatButtonLabel: {
        fontSize: 16,
    },
    detailCard: {
        marginHorizontal: 15,
        borderRadius: 10,
        // marginTop: -30, // REMOVED: Handled dynamically
        elevation: 3,
        backgroundColor: "#fff",
    },
    experienceCard: {
        marginHorizontal: 15,
        borderRadius: 10,
        marginTop: 20,
        elevation: 3,
        backgroundColor: "#fff",
    },
    detailsContainer: {
        paddingHorizontal: 5,
        paddingVertical: 10,
    },
    detailLabel: {
        fontSize: 12,
        color: "#777",
        marginTop: 8,
    },
    detailValue: {
        fontSize: 16,
        fontWeight: "600",
        color: "#333",
        paddingVertical: 4,
    },
    divider: {
        marginVertical: 12,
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
    emptyText: {
        textAlign: 'center',
        color: '#999',
        paddingVertical: 20,
    },
});

export default ViewProfile;