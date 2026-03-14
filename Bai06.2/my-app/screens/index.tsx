import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  StyleSheet,
} from "react-native";
import { useState } from "react";
import api from "../services/api";
import { useAuth } from "../hooks/useAuth";

export default function LoginScreen({ navigation }: any) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { saveUser } = useAuth();

  const login = async () => {
    if (!email || !password) {
      Alert.alert("Thông báo", "Vui lòng nhập email và mật khẩu");
      return;
    }

    try {
      const res = await api.post("/login", { email, password });

      saveUser({
        id: res.data.user.id.toString(),
        username: res.data.user.username,
        email: res.data.user.email,
        token: res.data.token,
      });

      // 👉 Điều hướng đúng chuẩn
      navigation.replace("MainTabs");
    } catch {
      Alert.alert("Đăng nhập thất bại", "Sai email hoặc mật khẩu");
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Welcome to my app</Text>
        <Text style={styles.subtitle}>Login to your account</Text>

        <TextInput
          placeholder="Email"
          placeholderTextColor="#999"
          style={styles.input}
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />

        <TextInput
          placeholder="Password"
          placeholderTextColor="#999"
          secureTextEntry
          style={styles.input}
          value={password}
          onChangeText={setPassword}
        />

        <TouchableOpacity style={styles.button} onPress={login}>
          <Text style={styles.buttonText}>LOGIN</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => navigation.navigate("ForgotPassword")}
        >
          <Text style={styles.forgotText}>Quên mật khẩu?</Text>
        </TouchableOpacity>

        <Text style={styles.footerText}>
          Don't have an account?{" "}
          <Text
            style={styles.link}
            onPress={() => navigation.navigate("Register")}
          >
            Register
          </Text>
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#e8f4ff",
    justifyContent: "center",
    padding: 20,
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 25,
    padding: 28,
    shadowColor: "#7cc7ff",
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 8,
    borderWidth: 2,
    borderColor: "#b8deff",
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    textAlign: "center",
    color: "#0d5cb6",
    marginBottom: 5,
  },
  subtitle: {
    textAlign: "center",
    color: "#4f86b7",
    marginBottom: 30,
    fontSize: 15,
  },
  input: {
    backgroundColor: "#f4f9ff",
    borderRadius: 12,
    padding: 15,
    fontSize: 16,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "#b8deff",
    color: "#0d5cb6",
  },
  button: {
    backgroundColor: "#1a94ff",
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
  },
  buttonText: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "bold",
  },
  forgotText: {
    textAlign: "center",
    marginTop: 15,
    color: "#1a94ff",
    fontSize: 14,
    textDecorationLine: "underline",
  },
  footerText: {
    textAlign: "center",
    marginTop: 20,
    color: "#4f86b7",
    fontSize: 14,
  },
  link: {
    color: "#1a94ff",
    fontWeight: "bold",
    textDecorationLine: "underline",
  },
});
