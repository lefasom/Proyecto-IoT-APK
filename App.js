import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  ScrollView,
  StyleSheet,
} from "react-native";

import img1 from "./assets/detectar.png";
import img2 from "./assets/guardar.png";

export default function App() {
  const [messages, setMessages] = useState([]);
  const [lastMessage, setLastMessage] = useState("");
  const [input, setInput] = useState("");
  const [targetId, setTargetId] = useState("esp32_1");
  const [status, setStatus] = useState("Desconectado");
  const socketRef = useRef(null);

  const myId = "react-native-1"; // ID de este cliente

  useEffect(() => {
    const socket = new WebSocket("ws://proyecto-iot-backend-production.up.railway.app"); // cambia TU_IP_LOCAL por la IP de tu PC
    socketRef.current = socket;

    socket.onopen = () => {
      setStatus("Conectado");
      socket.send(JSON.stringify({ type: "register", id: myId }));
    };

    socket.onclose = () => setStatus("Desconectado");

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      const timestamp = new Date().toLocaleTimeString();
      const formattedMsg = `[${timestamp}] ${data.from} → ${myId} : ${data.msg}`;

      setMessages((prev) => [...prev, formattedMsg]);
      setLastMessage(data.msg);
    };

    return () => socket.close();
  }, []);

  const sendMessage = (msg) => {
    if (socketRef.current && msg.trim()) {
      const timestamp = new Date().toLocaleTimeString();
      const formattedMsg = `[${timestamp}] ${myId} → ${targetId} : ${msg}`;

      setMessages((prev) => [...prev, formattedMsg]);

      socketRef.current.send(
        JSON.stringify({
          type: "message",
          from: myId,
          to: targetId,
          msg,
        })
      );

      setLastMessage(msg);
      setInput("");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>React Native WebSocket con IDs</Text>

      {/* Estado y mensajes */}
      <View style={styles.console}>
        <Text style={styles.state}>Estado: {status}</Text>
        <ScrollView style={{ flex: 1 }}>
          {messages.map((msg, index) => (
            <Text key={index} style={styles.message}>
              {msg}
            </Text>
          ))}
        </ScrollView>
      </View>

      {/* Último mensaje */}
      <View style={styles.lastMsgBox}>
        <Text style={styles.lastMsg}>
          {lastMessage || "Esperando mensaje..."}
        </Text>
      </View>

      {/* Selección de destino */}
      <View style={{ marginTop: 10 }}>
        <Text>ESP32 destino:</Text>
        <TextInput
          value={targetId}
          onChangeText={setTargetId}
          style={styles.input}
          placeholder="ej: esp32-2"
        />
      </View>

      {/* Input manual */}
      <View style={{ flexDirection: "row", marginTop: 10 }}>
        <TextInput
          value={input}
          onChangeText={setInput}
          style={[styles.input, { flex: 1 }]}
          placeholder="Escribe un mensaje"
        />
        <TouchableOpacity
          onPress={() => sendMessage(input)}
          style={styles.sendBtn}
        >
          <Text style={{ color: "#fff" }}>Enviar</Text>
        </TouchableOpacity>
      </View>

      {/* Botones touch */}
      <View style={styles.buttonsRow}>
        {/* Agregar huella */}
        <View style={styles.btnWrapper}>
          <TouchableOpacity
            onPress={() => sendMessage("agregar_huella")}
            disabled={status !== "Conectado"}
            style={[
              styles.circleBtn,
              { backgroundColor: status === "Conectado" ? "#444" : "#999" },
            ]}
          >
            <Image source={img2} style={styles.imgBtn} />
          </TouchableOpacity>
          <Text style={styles.btnText}>Agregar huella</Text>
        </View>

        {/* Detectar huella */}
        <View style={styles.btnWrapper}>
          <TouchableOpacity
            onPress={() => sendMessage("detectar_huella")}
            disabled={status !== "Conectado"}
            style={[
              styles.circleBtn,
              { backgroundColor: status === "Conectado" ? "#444" : "#999" },
            ]}
          >
            <Image source={img1} style={styles.imgBtn} />
          </TouchableOpacity>
          <Text style={styles.btnText}>Detectar huella</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    alignItems: "center",
    padding: 20,
  },
  title: {
    color: "#fff",
    fontSize: 20,
    marginBottom: 10,
  },
  console: {
    backgroundColor: "#111",
    width: "100%",
    height: 180,
    borderWidth: 1,
    borderColor: "#0f0",
    padding: 10,
  },
  state: {
    color: "rgba(20,175,226,1)",
    fontSize: 14,
  },
  message: {
    color: "#0f0",
    fontSize: 13,
  },
  lastMsgBox: {
    backgroundColor: "#222",
    width: "100%",
    height: 80,
    borderWidth: 1,
    borderColor: "#f0f",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
  },
  lastMsg: {
    color: "#f0f",
    fontSize: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: "#888",
    padding: 8,
    borderRadius: 5,
    color: "#fff",
    marginTop: 5,
  },
  sendBtn: {
    backgroundColor: "#0a84ff",
    padding: 10,
    marginLeft: 5,
    borderRadius: 5,
    justifyContent: "center",
    alignItems: "center",
  },
  buttonsRow: {
    flexDirection: "row",
    gap: 50,
    marginTop: 20,
  },
  btnWrapper: {
    alignItems: "center",
  },
  circleBtn: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 2,
    borderColor: "#0f0",
    justifyContent: "center",
    alignItems: "center",
  },
  imgBtn: {
    width: "100%",
    height: "100%",
    borderRadius: 35,
    resizeMode: "cover",
  },
  btnText: {
    marginTop: 5,
    color: "#fff",
  },
});
