import React, { useState, useEffect } from "react";
import {
  TextInput,
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  ScrollView,
  Alert,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import { useNavigation } from "@react-navigation/native";
import api from "../../services/api"; // ajuste o caminho se necessário

const getTodayDate = () => {
  const today = new Date();
  const dd = String(today.getDate()).padStart(2, "0");
  const mm = String(today.getMonth() + 1).padStart(2, "0");
  const yyyy = today.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
};

function Cadastro() {
  const [nomeProduto, setNomeProduto] = useState(null);
  const [unidade, setUnidade] = useState("kg");
  const [quantidadePorUnidade, setQuantidadePorUnidade] = useState("");
  const [quantidadeDePacotes, setQuantidadeDePacotes] = useState("1");
  const [validade, setValidade] = useState("");
  const [descricao, setDescricao] = useState("");
  const [dataReceb, setDataReceb] = useState(getTodayDate());

  const navigation = useNavigation();

  const handleChangeValidade = (text) => {
    let digits = text.replace(/\D/g, "");
    if (digits.length > 2) {
      digits = digits.slice(0, 2) + "/" + digits.slice(2);
    }
    setValidade(digits.slice(0, 7)); // MM/AAAA
  };

  const handleConfirm = async () => {
    if (
      !nomeProduto ||
      !quantidadePorUnidade ||
      !validade ||
      !quantidadeDePacotes
    ) {
      Alert.alert("Atenção", "Preencha todos os campos obrigatórios!");
      return;
    }

    const payload = {
      nomeProduto,
      unidade,
      quantidadePorUnidade: Number(quantidadePorUnidade),
      quantidadeDePacotes: Number(quantidadeDePacotes),
      validade,
      dataRecebimento: dataReceb,
      descricao: descricao.trim() || "Sem descrição",
    };

    try {
      const response = await api.post("/api/produtos", payload);

      if (response.status === 201) {
        Alert.alert("Sucesso", "Produto cadastrado com sucesso!");

        // Limpa campos
        setNomeProduto(null);
        setUnidade("kg");
        setQuantidadePorUnidade("");
        setQuantidadeDePacotes("1");
        setValidade("");
        setDescricao("");
        setDataReceb(getTodayDate());

        // Navega para Relatórios (vai recarregar a lista lá)
        navigation.navigate("Relatórios");
      }
    } catch (error) {
      console.log("Erro completo:", error);
      const msg =
        error.response?.data?.erro ||
        error.message ||
        "Erro ao conectar com o servidor";
      Alert.alert("Erro", msg);
    }
  };

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
      <View style={styles.container}>
        <View style={styles.centralizaitem}>
          {/* Produto */}
          <View style={styles.Pickerborder}>
            <Picker
              selectedValue={nomeProduto}
              onValueChange={setNomeProduto}
              mode="dropdown"
              dropdownIconColor="#000"
              style={styles.Picker}
            >
              <Picker.Item label="Nome do Produto" value={null} />
              <Picker.Item label="Arroz" value="Arroz" />
              <Picker.Item label="Feijão" value="Feijão" />
              <Picker.Item label="Macarrão" value="Macarrão" />
              <Picker.Item label="Açúcar" value="Açúcar" />
              <Picker.Item label="Café" value="Café" />
              {/* Adicione mais produtos conforme necessário */}
            </Picker>
          </View>

          {/* Quantidade + Unidade */}
          <View style={styles.rowInputs}>
            <TextInput
              placeholder="Quantidade (ex: 5, 500, 1.5)"
              style={styles.input}
              keyboardType="numeric"
              value={quantidadePorUnidade}
              onChangeText={(t) => setQuantidadePorUnidade(t.replace(/[^0-9.]/g, ""))}
            />

            <View style={styles.inputPicker}>
              <Picker
                selectedValue={unidade}
                onValueChange={setUnidade}
                mode="dropdown"
                dropdownIconColor="#000"
                style={styles.pickerUnidade}
              >
                <Picker.Item label="g" value="g" />
                <Picker.Item label="kg" value="kg" />
                <Picker.Item label="ml" value="ml" />
                <Picker.Item label="L" value="L" />
              </Picker>
            </View>

            <TextInput
              placeholder="Nº de pacotes"
              style={styles.input}
              keyboardType="numeric"
              value={quantidadeDePacotes}
              onChangeText={(t) => setQuantidadeDePacotes(t.replace(/\D/g, ""))}
            />
          </View>

          {/* Validade (MM/AAAA) */}
          <TextInput
            placeholder="Validade (MM/AAAA)"
            style={styles.inputFull}
            maxLength={7}
            keyboardType="numeric"
            value={validade}
            onChangeText={handleChangeValidade}
          />

          {/* Descrição */}
          <TextInput
            placeholder="Descrição (opcional)"
            style={styles.descricao}
            multiline
            numberOfLines={4}
            value={descricao}
            onChangeText={setDescricao}
          />

          {/* Data de Recebimento (fixa) */}
          <TextInput
            placeholder="Data de Recebimento"
            style={styles.dtreceb}
            value={dataReceb}
            editable={false}
          />

          {/* Botão Confirmar */}
          <TouchableOpacity style={styles.btnconfirm} onPress={handleConfirm}>
            <Text style={styles.txtbtnconfirm}>Confirmar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

// Estilos atualizados (ajustados para melhor layout)
const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#f9f9f9" },
  centralizaitem: { alignItems: "center", gap: 16 },
  Pickerborder: {
    borderWidth: 2,
    borderColor: "#215727",
    borderRadius: 8,
    width: "90%",
    overflow: "hidden",
  },
  Picker: { height: 50, width: "100%" },
  rowInputs: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    width: "90%",
    gap: 12,
  },
  input: {
    borderWidth: 2,
    borderColor: "#215727",
    borderRadius: 8,
    padding: 10,
    fontSize: 16,
    width: "45%",
    backgroundColor: "#fff",
  },
  inputFull: {
    borderWidth: 2,
    borderColor: "#215727",
    borderRadius: 8,
    padding: 10,
    fontSize: 16,
    width: "90%",
    backgroundColor: "#fff",
  },
  inputPicker: {
    borderWidth: 2,
    borderColor: "#215727",
    borderRadius: 8,
    overflow: "hidden",
    backgroundColor: "#fff",
    width: "30%",
  },
  pickerUnidade: { height: 50, width: "100%" },
  descricao: {
    borderWidth: 2,
    borderColor: "#215727",
    borderRadius: 8,
    padding: 10,
    fontSize: 16,
    height: 120,
    textAlignVertical: "top",
    width: "90%",
    backgroundColor: "#fff",
  },
  dtreceb: {
    borderWidth: 2,
    borderColor: "#215727",
    borderRadius: 8,
    padding: 10,
    fontSize: 16,
    width: "90%",
    backgroundColor: "#f0f0f0",
    color: "#555",
  },
  btnconfirm: {
    width: "90%",
    height: 52,
    backgroundColor: "#215727",
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
  },
  txtbtnconfirm: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
});

export default Cadastro;