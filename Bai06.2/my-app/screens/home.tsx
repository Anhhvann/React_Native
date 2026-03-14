import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../hooks/useAuth";
import { useEffect, useState } from "react";
import api from "../services/api";
import { FlatList } from "react-native";

export default function HomeScreen({ navigation }: any) {
  const { user } = useAuth();

  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loadingBooks, setLoadingBooks] = useState(true);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState(null);

  const [bestSellers, setBestSellers] = useState([]);
  const [loadingBest, setLoadingBest] = useState(true);

  const [topDiscounts, setTopDiscounts] = useState([]);
  const [loadingDiscount, setLoadingDiscount] = useState(true);

  const [allBooks, setAllBooks] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [flashSaleCountdown, setFlashSaleCountdown] = useState({
    hours: "02",
    minutes: "45",
    seconds: "12",
  });

  const flashSaleLabels = ["SELLING FAST", "HOT DEAL", "LIMITED"];

  const flashSaleItems = topDiscounts.slice(0, 3);

  const formatCountdownUnit = (value: number) => String(value).padStart(2, "0");

  // ---------------------------
  // LOAD SÁCH THEO DANH MỤC
  // ---------------------------
  const loadBooks = async () => {
    if (categoryFilter === null) return;

    setLoadingBooks(true);

    try {
      let params: any = { category: categoryFilter };

      const res = await api.get("/books", { params });
      setBooks(res.data);
    } catch (err) {
      console.log("Lỗi load sách:", err);
    } finally {
      setLoadingBooks(false);
    }
  };

  useEffect(() => {
    loadBooks();
  }, [categoryFilter]);

  // ---------------------------
  // LOAD DANH MỤC
  // ---------------------------
  const loadCategories = async () => {
    try {
      const res = await api.get("/categories");
      setCategories(res.data);
    } catch (err) {
      console.log("Lỗi load danh mục:", err);
    } finally {
      setLoadingCategories(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  // ---------------------------
  // LOAD BEST SELLERS
  // ---------------------------
  const loadBestSellers = async () => {
    try {
      const res = await api.get("/books/best-sellers");
      setBestSellers(res.data);
    } catch (err) {
      console.log("Lỗi load best sellers:", err);
    } finally {
      setLoadingBest(false);
    }
  };

  useEffect(() => {
    loadBestSellers();
  }, []);

  // ---------------------------
  // LOAD TOP DISCOUNT
  // ---------------------------
  const loadTopDiscounts = async () => {
    try {
      const res = await api.get("/books/top-discount?limit=20");
      setTopDiscounts(res.data);
    } catch (err) {
      console.log("Lỗi load top discounts:", err);
    } finally {
      setLoadingDiscount(false);
    }
  };

  useEffect(() => {
    loadTopDiscounts();
  }, []);

  useEffect(() => {
    const deadline = Date.now() + (2 * 60 * 60 + 45 * 60 + 12) * 1000;

    const timer = setInterval(() => {
      const remaining = Math.max(deadline - Date.now(), 0);
      const hours = Math.floor(remaining / (1000 * 60 * 60));
      const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((remaining % (1000 * 60)) / 1000);

      setFlashSaleCountdown({
        hours: formatCountdownUnit(hours),
        minutes: formatCountdownUnit(minutes),
        seconds: formatCountdownUnit(seconds),
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // 1. Cập nhật loadAllBooks để xử lý loading tốt hơn
    const loadAllBooks = async () => {
      if (!hasMore || loadingMore) return;

      setLoadingMore(true);
      try {
        const res = await api.get("/books", {
          params: { page, limit: 10 },
        });

        // --- ĐOẠN LÀM CHẬM Ở ĐÂY ---
            // Bao bọc phần set dữ liệu vào setTimeout
            setTimeout(() => {
              if (res.data.length === 0) {
                setHasMore(false);
              } else {
                setAllBooks((prev) => {
                  const newList = res.data.filter(
                    (item) => !prev.some((b) => b.id === item.id)
                  );
                  return [...prev, ...newList];
                });
                setPage((prev) => prev + 1);
              }
              setLoadingMore(false); // Tắt loading sau khi đã đợi xong
            }, 1500); // 1500ms = 1.5 giây (Ông muốn chậm hơn thì tăng số này lên)
            // ----------------------------
      } catch (err) {
        console.log("Lỗi tải tất cả sách:", err);
      } finally {
        setLoadingMore(false);
      }
    };

  useEffect(() => {
    loadAllBooks();
  }, []);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#F5F5F5" }}>
      <ScrollView showsVerticalScrollIndicator={false}
                    onScroll={({ nativeEvent }) => {
                      const isCloseToBottom = nativeEvent.layoutMeasurement.height + nativeEvent.contentOffset.y >= nativeEvent.contentSize.height - 20;
                      if (isCloseToBottom) {
                        loadAllBooks(); // Tự gọi hàm tải thêm khi lướt gần tới đáy
                      }
                    }}
                    scrollEventThrottle={400} >

        {/* HEADER */}
        <View
          style={{
            backgroundColor: "#1a94ff",
            paddingVertical: 25,
            paddingHorizontal: 20,
            borderBottomLeftRadius: 20,
            borderBottomRightRadius: 20,
          }}
        >
          <Text style={{ color: "#fff", fontSize: 26, fontWeight: "bold" }}>
            UTE Book Store
          </Text>

          <Text style={{ color: "#eee", marginBottom: 12 }}>
            Tri thức mới – Tương lai mới
          </Text>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => navigation.navigate("SearchScreen")}
            style={{
              flexDirection: "row",
              backgroundColor: "#fff",
              borderRadius: 12,
              alignItems: "center",
              paddingHorizontal: 12,
              paddingVertical: 10,
            }}
          >
            <Ionicons name="search" size={20} color="#666" />
            <Text style={{ marginLeft: 10, color: "#999" }}>
              Tìm kiếm sách...
            </Text>
          </TouchableOpacity>
        </View>

        {/* FLASH SALE */}
        <View
          style={{
            marginHorizontal: 20,
            marginTop: 18,
            marginBottom: 6,
            backgroundColor: "#fff",
            borderRadius: 20,
            padding: 16,
            elevation: 4,
            shadowColor: "#7cc7ff",
            shadowOpacity: 0.18,
            shadowRadius: 10,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 14,
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Text
                style={{
                  fontSize: 24,
                  fontWeight: "900",
                  fontStyle: "italic",
                  color: "#ff424e",
                  marginRight: 8,
                }}
              >
                FLASHSALE
              </Text>

              <View style={{ flexDirection: "row", alignItems: "center" }}>
                {[flashSaleCountdown.hours, flashSaleCountdown.minutes, flashSaleCountdown.seconds].map((unit, index) => (
                  <View key={`${unit}-${index}`} style={{ flexDirection: "row", alignItems: "center" }}>
                    <View
                      style={{
                        minWidth: 28,
                        paddingVertical: 4,
                        borderRadius: 6,
                        backgroundColor: "#13203a",
                        alignItems: "center",
                      }}
                    >
                      <Text style={{ color: "#fff", fontSize: 13, fontWeight: "800" }}>{unit}</Text>
                    </View>
                    {index < 2 ? (
                      <Text style={{ marginHorizontal: 5, color: "#13203a", fontWeight: "800" }}>:</Text>
                    ) : null}
                  </View>
                ))}
              </View>
            </View>

            <TouchableOpacity>
              <Text style={{ color: "#8a94a6", fontSize: 14, fontWeight: "600" }}>See All</Text>
            </TouchableOpacity>
          </View>

          {loadingDiscount ? (
            <View style={{ paddingVertical: 30, alignItems: "center" }}>
              <ActivityIndicator size="small" color="#1a94ff" />
            </View>
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {flashSaleItems.map((item: any, index: number) => {
                const fallbackOriginal = Number(item.original_price || item.price * 1.2);
                const discountPercent = Math.max(5, Math.round(Number(item.discount_percent || 0)));
                const progress = Math.min(100, 35 + index * 20);

                return (
                  <TouchableOpacity
                    key={item.id}
                    style={{
                      width: 122,
                      marginRight: index === flashSaleItems.length - 1 ? 0 : 14,
                    }}
                    onPress={() => navigation.navigate("BookDetail", { id: item.id })}
                  >
                    <View
                      style={{
                        backgroundColor: index === 0 ? "#f6f1dd" : index === 1 ? "#f4e2d7" : "#5e9d9a",
                        borderRadius: 12,
                        padding: 10,
                        alignItems: "center",
                        position: "relative",
                      }}
                    >
                      <View
                        style={{
                          position: "absolute",
                          top: -8,
                          right: 8,
                          backgroundColor: "#ff6a39",
                          borderRadius: 6,
                          paddingHorizontal: 8,
                          paddingVertical: 3,
                          zIndex: 1,
                        }}
                      >
                        <Text style={{ color: "#fff", fontSize: 11, fontWeight: "800" }}>
                          -{discountPercent}%
                        </Text>
                      </View>

                      <Image
                        source={{ uri: item.cover_image }}
                        style={{ width: 84, height: 120, borderRadius: 4, backgroundColor: "#fff" }}
                        resizeMode="cover"
                      />
                    </View>

                    <Text
                      numberOfLines={1}
                      style={{
                        marginTop: 10,
                        fontSize: 12,
                        fontWeight: "700",
                        color: "#2c3e50",
                      }}
                    >
                      {item.title}
                    </Text>

                    <Text style={{ marginTop: 6, color: "#ff424e", fontSize: 14, fontWeight: "800" }}>
                      ₫{Number(item.price).toLocaleString("vi-VN")}
                    </Text>

                    <Text
                      style={{
                        marginTop: 2,
                        color: "#9aa5b5",
                        fontSize: 11,
                        textDecorationLine: "line-through",
                      }}
                    >
                      ₫{fallbackOriginal.toLocaleString("vi-VN")}
                    </Text>

                    <View
                      style={{
                        marginTop: 8,
                        height: 8,
                        borderRadius: 999,
                        backgroundColor: "#d8dee8",
                        overflow: "hidden",
                      }}
                    >
                      <View
                        style={{
                          width: `${progress}%`,
                          height: "100%",
                          borderRadius: 999,
                          backgroundColor: "#ff6a39",
                        }}
                      />
                    </View>

                    <Text style={{ marginTop: 6, color: "#6b7280", fontSize: 11, fontWeight: "700" }}>
                      {flashSaleLabels[index] || "HOT DEAL"}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          )}
        </View>

        {/* --- CATEGORY LIST --- */}
        <Text
          style={{
            fontSize: 20,
            fontWeight: "bold",
            marginLeft: 20,
            marginBottom: 10,
          }}
        >
          Danh mục
        </Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ paddingLeft: 20, marginBottom: 10 }}
        >
          {loadingCategories ? (
            <Text>Đang tải...</Text>
          ) : (
            categories.map((cat: any) => (
              <TouchableOpacity
                key={cat.id}
                onPress={() => {
                  if (categoryFilter === cat.id) setCategoryFilter(null);
                  else setCategoryFilter(cat.id);
                }}
                style={{
                  backgroundColor:
                    categoryFilter === cat.id ? "#1a94ff" : "#fff",
                  width: 80,
                  height: 80,
                  justifyContent: "center",
                  alignItems: "center",
                  marginRight: 15,
                  borderRadius: 16,
                  elevation: 3,
                }}
              >
                <Ionicons
                  name="book-outline"
                  size={26}
                  color={categoryFilter === cat.id ? "#fff" : "#1a94ff"}
                />
                <Text
                  style={{
                    marginTop: 5,
                    fontSize: 12,
                    color: categoryFilter === cat.id ? "#fff" : "#000",
                  }}
                >
                  {cat.name}
                </Text>
              </TouchableOpacity>
            ))
          )}
        </ScrollView>

        {/* --- BOOK LIST WHEN FILTERING BY CATEGORY --- */}
        {categoryFilter && (
          <>
            <Text
              style={{
                fontSize: 20,
                fontWeight: "bold",
                marginLeft: 20,
                marginTop: 10,
                marginBottom: 10,
              }}
            >
              Sách thuộc danh mục
            </Text>

            {loadingBooks ? (
              <Text style={{ marginLeft: 20 }}>Đang tải...</Text>
            ) : (
              <FlatList
                data={books}
                numColumns={2}
                scrollEnabled={false}
                keyExtractor={(item) => item.id.toString()}
                columnWrapperStyle={{
                  justifyContent: "space-between",
                  paddingHorizontal: 20,
                }}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={{
                      width: "48%",
                      backgroundColor: "#fff",
                      borderRadius: 12,
                      padding: 12,
                      marginBottom: 15,
                    }}
                    onPress={() =>
                      navigation.navigate("BookDetail", { id: item.id })
                    }
                  >
                    <Image
                      source={{ uri: item.cover_image }}
                      style={{
                        width: "100%",
                        height: 160,
                        borderRadius: 10,
                        marginBottom: 8,
                      }}
                    />

                    <Text numberOfLines={2} style={{ fontWeight: "bold" }}>
                      {item.title}
                    </Text>

                    <Text style={{ color: "#999", fontSize: 12 }}>
                      {item.author_name}
                    </Text>

                    <Text
                      style={{
                        color: "#0d5cb6",
                        fontWeight: "bold",
                        marginTop: 4,
                      }}
                    >
                      {Number(item.price).toLocaleString("vi-VN")}đ
                    </Text>
                  </TouchableOpacity>
                )}
              />
            )}
          </>
        )}

        {/* --- BEST SELLERS --- */}
        {!categoryFilter && (
          <>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                paddingHorizontal: 20,
                marginTop: 20,
              }}
            >
              <Text style={{ fontSize: 20, fontWeight: "bold" }}>
                Top 10 sách bán chạy nhất
              </Text>
            </View>

            {loadingBest ? (
              <Text style={{ marginLeft: 20 }}>Đang tải...</Text>
            ) : (
              <FlatList
                data={bestSellers}
                horizontal
                keyExtractor={(item) => item.id.toString()}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{
                  paddingLeft: 20,
                  paddingVertical: 10,
                }}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={{
                      width: 150,
                      backgroundColor: "#fff",
                      borderRadius: 16,
                      padding: 10,
                      marginRight: 15,
                      elevation: 3,
                    }}
                    onPress={() =>
                      navigation.navigate("BookDetail", { id: item.id })
                    }
                  >
                    <Image
                      source={{ uri: item.cover_image }}
                      style={{ width: "100%", height: 140, borderRadius: 10 }}
                    />

                    <Text
                      style={{ fontWeight: "bold", marginTop: 6 }}
                      numberOfLines={1}
                    >
                      {item.title}
                    </Text>

                    <Text style={{ color: "#999", fontSize: 12 }}>
                      {item.author_name}
                    </Text>

                    <Text
                      style={{
                        color: "#0d5cb6",
                        fontSize: 16,
                        fontWeight: "bold",
                        marginTop: 4,
                      }}
                    >
                      {Number(item.price).toLocaleString("vi-VN")}đ
                    </Text>

                    <Text
                      style={{
                        textDecorationLine: "line-through",
                        color: "#999",
                        fontSize: 12,
                      }}
                    >
                      {Number(item.original_price).toLocaleString("vi-VN")}đ
                    </Text>
                  </TouchableOpacity>
                )}
              />
            )}
          </>
        )}

        {/* --- TOP DISCOUNTS --- */}
        <Text
          style={{
            fontSize: 20,
            fontWeight: "bold",
            marginLeft: 20,
            marginTop: 20,
            marginBottom: 10,
          }}
        >
          Giảm giá nhiều nhất
        </Text>

        {loadingDiscount ? (
          <Text style={{ marginLeft: 20 }}>Đang tải...</Text>
        ) : (
          <FlatList
            data={topDiscounts}
            numColumns={2}
            scrollEnabled={false}
            keyExtractor={(item) => item.id.toString()}
            columnWrapperStyle={{
              justifyContent: "space-between",
              paddingHorizontal: 20,
            }}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={{
                  width: "48%",
                  backgroundColor: "#fff",
                  borderRadius: 16,
                  padding: 12,
                  marginBottom: 15,
                  elevation: 3,
                }}
                onPress={() =>
                  navigation.navigate("BookDetail", { id: item.id })
                }
              >
                <Image
                  source={{ uri: item.cover_image }}
                  style={{
                    width: "100%",
                    height: 160,
                    borderRadius: 12,
                    marginBottom: 10,
                  }}
                />

                <Text numberOfLines={2} style={{ fontWeight: "bold" }}>
                  {item.title}
                </Text>

                <Text style={{ color: "#999", fontSize: 12 }}>
                  {item.author_name || "Không rõ"}
                </Text>

                <Text
                  style={{
                    marginTop: 6,
                    color: "#E53935",
                    fontWeight: "bold",
                    fontSize: 16,
                  }}
                >
                  {Number(item.price).toLocaleString("vi-VN")}đ
                </Text>

                <Text
                  style={{
                    textDecorationLine: "line-through",
                    color: "#999",
                    fontSize: 12,
                  }}
                >
                  {Number(item.original_price).toLocaleString("vi-VN")}đ
                </Text>

                <View
                  style={{
                    backgroundColor: "#00b6f0",
                    paddingVertical: 3,
                    paddingHorizontal: 8,
                    borderRadius: 8,
                    alignSelf: "flex-start",
                    marginTop: 5,
                  }}
                >
                  <Text
                    style={{ color: "#fff", fontSize: 12, fontWeight: "bold" }}
                  >
                    -{Math.round(item.discount_percent)}%
                  </Text>
                </View>
              </TouchableOpacity>
            )}
          />
        )}

        {/* --- ALL BOOKS (lazy loading) --- */}
        <Text
          style={{
            fontSize: 20,
            fontWeight: "bold",
            marginLeft: 20,
            marginTop: 20,
            marginBottom: 10
          }}
        >
          Tất cả sách
        </Text>

        <FlatList
          data={allBooks}
          numColumns={2}
          scrollEnabled={false} // Vẫn giữ false vì đang nằm trong ScrollView
          keyExtractor={(item, index) => item.id.toString() + index}
          columnWrapperStyle={{
            justifyContent: "space-between",
            paddingHorizontal: 20,
          }}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={{
                width: "48%",
                backgroundColor: "#fff",
                borderRadius: 12,
                padding: 12,
                marginBottom: 15,
              }}
              onPress={() => navigation.navigate("BookDetail", { id: item.id })}
            >
              <Image
                source={{ uri: item.cover_image }}
                style={{
                  width: "100%",
                  height: 160,
                  borderRadius: 12,
                  marginBottom: 10,
                }}
              />
              <Text numberOfLines={2} style={{ fontWeight: "bold" }}>
                {item.title}
              </Text>
              <Text style={{ color: "#999", fontSize: 12 }}>
                {item.author_name}
              </Text>
              <Text
                style={{
                  marginTop: 6,
                  color: "#0d5cb6",
                  fontWeight: "bold",
                  fontSize: 16,
                }}
              >
                {Number(item.price).toLocaleString("vi-VN")}đ
              </Text>
            </TouchableOpacity>
          )}
        />

        {/* LOAD MORE - Hiện vòng tròn quay (Spinner) */}
        {loadingMore && (
          <View
            style={{
              paddingVertical: 40, // Tăng khoảng cách để dễ thấy vòng quay
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            {/* Đây chính là cái vòng tròn quay */}
            <ActivityIndicator size="large" color="#1a94ff" />

            <Text style={{ marginTop: 12, color: "#666", fontSize: 14 }}>
              Đang tải thêm sách...
            </Text>
          </View>
        )}

        {/* Khoảng trống cuối trang để không bị dính sát mép dưới */}
        <View style={{ height: 60 }} />
      </ScrollView>
    </SafeAreaView>
  );
}