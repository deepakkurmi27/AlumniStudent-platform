import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Alert,
  TouchableOpacity,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { useState } from "react";
import { useRouter } from "expo-router";
import { Picker } from "@react-native-picker/picker";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import API_BASE_URL from "../config/api";

export default function Signup() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rollnumber, setRollnumber] = useState("");
  const [graduationYear, setGraduationYear] = useState("");
  const [branch, setBranch] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const handleSignup = async () => {
    if (!name || !rollnumber || !email || !password || !branch || !graduationYear) {
      Alert.alert("Error", "Please fill all fields before signing up.");
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          rollnumber,
          email,
          password,
          branch,
          graduationYear,
        }),
      });

      const data = await response.json();

      if (data.success) {
        Alert.alert(
          "Success",
          data.message ||
            "Signup successful! You will be notified upon admin approval."
        );
        router.replace("/login");
      } else {
        Alert.alert("Error", data.message || "Signup failed");
      }
    } catch (error) {
      console.error(error);
      Alert.alert("Error", "Something went wrong");
    }
  };

  const getCurrentYear = () => new Date().getFullYear();
  const years = Array.from(
    { length: getCurrentYear() - 2009 + 5 },
    (_, i) => (2010 + i).toString()
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.header}>
            <MaterialCommunityIcons
              name="account-plus-outline"
              size={50}
              color="#00C853"
              style={{ alignSelf: "center" }}
            />
            <Text style={styles.title}>Create Account</Text>
            <Text style={styles.subtitle}>Fill your details to register</Text>
          </View>

          {/* Name Input */}
          {customTextInput(name, setName, "Name", "account-circle-outline", "default", false)}

          {/* Roll Number Input */}
          {customTextInput(rollnumber, setRollnumber, "Roll Number", "numeric", "text", false)}

          {/* Email Input */}
          {customTextInput(email, setEmail, "Email", "email-outline", "email-address", false)}

          {/* Branch Picker */}
          <Text style={styles.label}>Branch</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={branch}
              onValueChange={(val) => setBranch(val)}
              itemStyle={styles.pickerItem}
            >
              <Picker.Item label="Select Branch" value="" style={{ color: "#999" }} />
              <Picker.Item label="Computer Science" value="cse" />
              <Picker.Item label="Civil Engineering" value="civil" />
              <Picker.Item label="Mechanical Engineering" value="mech" />
              <Picker.Item label="Electrical Engineering" value="ee" />
              <Picker.Item label="Electronics & Communication" value="ece" />
            </Picker>
          </View>

          {/* Graduation Year Picker */}
          <Text style={styles.label}>Graduation Year</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={graduationYear}
              onValueChange={(val) => setGraduationYear(val)}
              itemStyle={styles.pickerItem}
            >
              <Picker.Item label="Select Graduation Year" value="" style={{ color: "#999" }} />
              {years.map((year) => (
                <Picker.Item key={year} label={year} value={year} />
              ))}
            </Picker>
          </View>

          {/* Password Input */}
          <View style={styles.inputGroup}>
            <MaterialCommunityIcons
              name="lock-outline"
              size={20}
              color="#666"
              style={styles.inputIcon}
            />
            <TextInput
              style={styles.input}
              placeholder="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!isPasswordVisible}
              placeholderTextColor="#999"
            />
            <TouchableOpacity
              style={styles.passwordToggle}
              onPress={() => setIsPasswordVisible(!isPasswordVisible)}
            >
              <MaterialCommunityIcons
                name={isPasswordVisible ? "eye-off-outline" : "eye-outline"}
                size={20}
                color="#666"
              />
            </TouchableOpacity>
          </View>

          {/* Sign Up Button */}
          <TouchableOpacity style={styles.button} onPress={handleSignup}>
            <Text style={styles.buttonText}>Sign Up</Text>
          </TouchableOpacity>

          {/* Login Link */}
          <TouchableOpacity onPress={() => router.replace("/login")}>
            <Text style={styles.link}>
              Already have an account? <Text style={styles.linkStrong}>Log in</Text>
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// Reusable custom input field
const customTextInput = (value, onChangeText, placeholder, iconName, keyboardType, isSecure) => (
  <View style={styles.inputGroup}>
    <MaterialCommunityIcons name={iconName} size={20} color="#666" style={styles.inputIcon} />
    <TextInput
      style={styles.input}
      placeholder={placeholder}
      value={value}
      onChangeText={onChangeText}
      keyboardType={keyboardType}
      autoCapitalize="none"
      secureTextEntry={isSecure}
      placeholderTextColor="#999"
    />
  </View>
);

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 30,
    paddingVertical: 50,
    justifyContent: "center",
  },
  header: {
    marginLeft:0,
    marginBottom: 30,
  },
  title: {
    fontSize: 30,
    fontWeight: "900",
    color: "#333",
    marginTop: 15,
    marginLeft:40,
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
    marginTop: 5,
    marginLeft:50,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
    marginLeft: 5,
  },
  inputGroup: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E0E0E0",
    paddingHorizontal: 15,
    marginBottom: 20,
    borderRadius: 10,
    backgroundColor: "#F5F5F5",
    minHeight: 50,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 16,
    color: "#333",
  },
  passwordToggle: {
    padding: 5,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: "#E0E0E0",
    borderRadius: 10,
    marginBottom: 20,
    overflow: "hidden",
    backgroundColor: "#F5F5F5",
  },
  pickerItem: {
    fontSize: 16,
    color: "#333",
  },
  button: {
    backgroundColor: "#00C853",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
    marginBottom: 30,
    shadowColor: "#00C853",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "bold",
  },
  link: {
    marginTop: 15,
    color: "#666",
    textAlign: "center",
    fontSize: 14,
  },
  linkStrong: {
    color: "#1E88E5",
    fontWeight: "bold",
  },
});
