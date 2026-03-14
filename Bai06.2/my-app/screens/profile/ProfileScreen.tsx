import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useAuth } from "../../hooks/useAuth";
import { BASE_URL } from "../../services/runtimeConfig";
import api from "../../services/api";
import { useFocusEffect } from "@react-navigation/native";
import { RefreshControl } from "react-native";

const initialOverview = {
  cartItems: 0,
  totalOrders: 0,
  pendingOrders: 0,
  shippingOrders: 0,
  completedOrders: 0,
};

export default function ProfileScreen() {
  const navigation = useNavigation<any>();
  const { user, loadUser, logout } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [loadingOverview, setLoadingOverview] = useState(false);
  const [overview, setOverview] = useState(initialOverview);

  console.log("USER DATA FROM CONTEXT:", user);
  console.log("AVATAR URL:", `${BASE_URL}/uploads/${user?.avatar}`);

  const summarizeOrders = (orders: any[]) => {
    let pendingOrders = 0;
    let shippingOrders = 0;
    let completedOrders = 0;

    for (const order of orders) {
      const status = String(order?.status || "").toLowerCase();

      if (["pending", "confirmed"].includes(status)) {
        pendingOrders += 1;
      } else if (["processing", "preparing", "delivery", "shipping"].includes(status)) {
        shippingOrders += 1;
      } else if (["success", "completed", "delivered"].includes(status)) {
        completedOrders += 1;
      }
    }

    return {
      totalOrders: orders.length,
      pendingOrders,
      shippingOrders,
      completedOrders,
    };
  };

  const loadOverview = async (userId?: number) => {
    if (!userId) {
      setOverview(initialOverview);
      return;
    }

    setLoadingOverview(true);
    try {
      const [cartRes, orderRes] = await Promise.all([
        api.get(`/cart/${userId}`),
        api.get(`/orders/user/${userId}`),
      ]);

      const cartItems = Array.isArray(cartRes.data)
        ? cartRes.data.reduce(
            (total: number, item: any) => total + Number(item?.quantity || 0),
            0
          )
        : 0;

      const orders = Array.isArray(orderRes.data) ? orderRes.data : [];

      setOverview({
        cartItems,
        ...summarizeOrders(orders),
      });
    } catch (error) {
      console.log("Load overview failed:", error);
      setOverview(initialOverview);
    } finally {
      setLoadingOverview(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadUser();
    await loadOverview(user?.id);
    setRefreshing(false);
  };

  useFocusEffect(
    useCallback(() => {
      loadUser();
      loadOverview(user?.id);
    }, [user?.id])
  );

  const handleLogout = async () => {
    await logout();
    navigation.replace("Login");
  };

  const avatarSource = user?.avatar
    ? { uri: `${BASE_URL}/uploads/${user.avatar}` }
    : { uri: "https://cdn-icons-png.flaticon.com/512/149/149071.png" };

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View style={styles.header}>
          <View style={styles.headerTopRow}>
            <Text style={styles.headerText}>Tôi</Text>
            <TouchableOpacity style={styles.iconButton}>
              <Ionicons name="notifications-outline" size={22} color="#fff" />
            </TouchableOpacity>
          </View>

          <View style={styles.profileHero}>
            <Image
              source={avatarSource}
              onError={(err) => console.log("🔥 IMAGE ERROR:", err.nativeEvent.error)}
              style={styles.heroAvatar}
            />

            <View style={styles.heroContent}>
              <Text style={styles.name}>{user?.username || "Khách hàng"}</Text>
              <Text style={styles.username}>{user?.email || "Chưa cập nhật email"}</Text>

              <TouchableOpacity
                style={styles.editButton}
                onPress={() => navigation.navigate("EditInfo")}
              >
                <Text style={styles.editText}>Sửa hồ sơ</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.quickStatsRow}>
            <QuickStat label="Trong giỏ" value={overview.cartItems} />
            <QuickStat label="Đơn của tôi" value={overview.totalOrders} />
            <QuickStat label="Chờ xử lý" value={overview.pendingOrders} />
          </View>
        </View>

        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Đơn mua</Text>
            <TouchableOpacity onPress={() => navigation.navigate("OrderHistory")}>
              <Text style={styles.sectionLink}>Xem lịch sử</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.orderStatusRow}>
            <OrderShortcut
              icon="receipt-outline"
              label="Chờ xác nhận"
              value={overview.pendingOrders}
              onPress={() => navigation.navigate("OrderHistory")}
            />
            <OrderShortcut
              icon="cube-outline"
              label="Đang giao"
              value={overview.shippingOrders}
              onPress={() => navigation.navigate("OrderHistory")}
            />
            <OrderShortcut
              icon="checkmark-done-outline"
              label="Hoàn thành"
              value={overview.completedOrders}
              onPress={() => navigation.navigate("OrderHistory")}
            />
            <OrderShortcut
              icon="cart-outline"
              label="Giỏ hàng"
              value={overview.cartItems}
              onPress={() => navigation.navigate("Cart")}
            />
          </View>

          {loadingOverview ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator color="#1a94ff" />
            </View>
          ) : null}
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Tài khoản của tôi</Text>

          <View style={styles.contactBlock}>
            {user?.email && (
              <View style={styles.infoRow}>
                <Ionicons name="mail-outline" size={20} color="#1a94ff" />
                <Text style={styles.infoText}>{user.email}</Text>
              </View>
            )}

            {user?.phone && (
              <View style={styles.infoRow}>
                <Ionicons name="call-outline" size={20} color="#1a94ff" />
                <Text style={styles.infoText}>{user.phone}</Text>
              </View>
            )}

            {user?.address && (
              <View style={styles.infoRow}>
                <Ionicons name="location-outline" size={20} color="#1a94ff" />
                <Text style={styles.infoText}>{user.address}</Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Tiện ích</Text>
          <MenuItem icon="bag-handle-outline" text="Giỏ hàng của tôi" badge={overview.cartItems} onPress={() => navigation.navigate("Cart")} />
          <MenuItem icon="reader-outline" text="Đơn hàng của tôi" badge={overview.totalOrders} onPress={() => navigation.navigate("OrderHistory")} />
          <MenuItem icon="location-outline" text="Địa chỉ nhận hàng" onPress={() => navigation.navigate("Address")} />
          <MenuItem icon="lock-closed-outline" text="Đổi mật khẩu" onPress={() => navigation.navigate("ChangePassword")} />
          <MenuItem icon="create-outline" text="Chỉnh sửa thông tin" onPress={() => navigation.navigate("EditInfo")} noBorder />
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutText}>Đăng xuất</Text>
        </TouchableOpacity>

        <Text style={styles.version}>UTE Book Store v1.0.0</Text>
      </ScrollView>
    </View>
  );
}

function QuickStat({ label, value }: any) {
  return (
    <View style={styles.quickStatItem}>
      <Text style={styles.quickStatValue}>{value}</Text>
      <Text style={styles.quickStatLabel}>{label}</Text>
    </View>
  );
}

function OrderShortcut({ icon, label, value, onPress }: any) {
  return (
    <TouchableOpacity style={styles.orderShortcut} onPress={onPress}>
      <View style={styles.orderIconWrap}>
        <Ionicons name={icon} size={22} color="#1a94ff" />
        {value > 0 ? (
          <View style={styles.orderBadge}>
            <Text style={styles.orderBadgeText}>{value}</Text>
          </View>
        ) : null}
      </View>
      <Text style={styles.orderLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

function MenuItem({ icon, text, onPress, noBorder, badge }: any) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.menuItem, noBorder ? { borderBottomWidth: 0 } : null]}
    >
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        <Ionicons name={icon} size={22} color="#1a94ff" />
        <Text style={styles.menuText}>{text}</Text>
      </View>
      <View style={styles.menuRight}>
        {badge > 0 ? (
          <View style={styles.menuBadge}>
            <Text style={styles.menuBadgeText}>{badge}</Text>
          </View>
        ) : null}
        <Ionicons name="chevron-forward" size={22} color="#999" />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f6f6f6" },

  header: {
    backgroundColor: "#1a94ff",
    paddingHorizontal: 18,
    paddingTop: 20,
    paddingBottom: 26,
  },
  headerTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 18,
  },
  headerText: { fontSize: 26, fontWeight: "800", color: "#fff" },
  iconButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.18)",
  },
  profileHero: {
    flexDirection: "row",
    alignItems: "center",
  },
  heroAvatar: { width: 76, height: 76, borderRadius: 38, borderWidth: 2, borderColor: "rgba(255,255,255,0.55)" },
  heroContent: { flex: 1, marginLeft: 14 },
  name: { fontSize: 21, fontWeight: "800", color: "#fff" },
  username: { fontSize: 13, color: "rgba(255,255,255,0.88)", marginTop: 3 },
  editButton: {
    alignSelf: "flex-start",
    marginTop: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.18)",
  },
  editText: { color: "#fff", fontWeight: "700", fontSize: 12 },
  quickStatsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#fff",
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 8,
    marginTop: 18,
  },
  quickStatItem: {
    flex: 1,
    alignItems: "center",
  },
  quickStatValue: {
    fontSize: 20,
    fontWeight: "800",
    color: "#1f1f1f",
  },
  quickStatLabel: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
  },
  sectionCard: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginTop: 14,
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#222",
  },
  sectionLink: {
    fontSize: 13,
    fontWeight: "600",
    color: "#1a94ff",
  },
  orderStatusRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  orderShortcut: {
    flex: 1,
    alignItems: "center",
  },
  orderIconWrap: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: "#e8f4ff",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  orderBadge: {
    position: "absolute",
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 4,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#1a94ff",
  },
  orderBadgeText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "700",
  },
  orderLabel: {
    marginTop: 8,
    fontSize: 12,
    color: "#555",
    textAlign: "center",
  },
  loadingRow: {
    paddingTop: 14,
    alignItems: "center",
  },
  contactBlock: {
    marginTop: 10,
  },

  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  infoText: { marginLeft: 10, color: "#555", fontSize: 14 },

  menuItem: {
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  menuText: { fontSize: 15, marginLeft: 12, color: "#333", fontWeight: "600" },
  menuRight: {
    flexDirection: "row",
    alignItems: "center",
  },
  menuBadge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    paddingHorizontal: 6,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#e8f4ff",
    marginRight: 10,
  },
  menuBadgeText: {
    color: "#1a94ff",
    fontSize: 11,
    fontWeight: "800",
  },

  logoutBtn: {
    backgroundColor: "#fff",
    paddingVertical: 15,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#b8deff",
  },
  logoutText: {
    color: "#1a94ff",
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center",
  },

  version: {
    textAlign: "center",
    marginTop: 16,
    marginBottom: 26,
    color: "#AAA",
  },
});
