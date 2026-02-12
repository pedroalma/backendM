import React, { useState, useCallback } from "react";
import {
  StyleSheet,
  View,
  TextInput,
  TouchableOpacity,
  Text,
  ScrollView,
  Alert,
} from "react-native";
import { Table, Row } from "react-native-table-component";
import { useFocusEffect, useRoute, useNavigation } from "@react-navigation/native";
import Orientation from "react-native-orientation-locker";
import RNHTMLtoPDF from "react-native-html-to-pdf";
import FileViewer from "react-native-file-viewer";

export default function Relatorios() {
  const route = useRoute();
  const navigation = useNavigation();

  const [tableData, setTableData] = useState([]);
  const [editingIndex, setEditingIndex] = useState(null);
  const [editData, setEditData] = useState([]);

  const widthArr = [90, 100, 90, 100, 160, 100, 80, 140];

  const getTurno = () => {
    const h = new Date().getHours();
    return h < 12 ? "Manhã" : h < 18 ? "Tarde" : "Noite";
  };

  const turnoAtual = getTurno();

  // 🔥 ORIENTAÇÃO + RECEBIMENTO DO ITEM
  useFocusEffect(
    useCallback(() => {
      Orientation.lockToLandscape();

      if (route.params?.novoItem) {
        const item = route.params.novoItem;

        const novaLinha = [
          item.nomeProduto,
          `${item.quantidadePorUnidade} ${item.unidade}`,
          item.quantidadeDePacotes,
          item.validade,
          item.descricao,
          item.dataReceb,
          turnoAtual,
        ];

        setTableData((prev) => [...prev, novaLinha]);

        navigation.setParams({ novoItem: null });
      }

      return () => {
        Orientation.lockToPortrait();
      };
    }, [route.params])
  );

  const startEditing = (i) => {
    setEditingIndex(i);
    setEditData([...tableData[i]]);
  };

  const cancelEditing = () => {
    setEditingIndex(null);
    setEditData([]);
  };

  const saveEditing = () => {
    const novaTabela = [...tableData];
    novaTabela[editingIndex] = editData;
    setTableData(novaTabela);
    setEditingIndex(null);
    setEditData([]);
  };

  const deleteRow = (i) => {
    setTableData((prev) => prev.filter((_, index) => index !== i));
  };

  const gerarPDF = async () => {
    if (tableData.length === 0) {
      Alert.alert("Erro", "Não há dados para gerar o PDF.");
      return;
    }

    const htmlContent = `
      <html>
        <body>
          <h1>Relatório de Doações</h1>
          <table border="1" style="width:100%; border-collapse:collapse;">
            <tr>
              <th>Produto</th>
              <th>Peso</th>
              <th>Quantidade</th>
              <th>Validade</th>
              <th>Descrição</th>
              <th>Recebimento</th>
              <th>Turno</th>
            </tr>
            ${tableData
              .map(
                (row) => `
                <tr>
                  <td>${row[0]}</td>
                  <td>${row[1]}</td>
                  <td>${row[2]}</td>
                  <td>${row[3]}</td>
                  <td>${row[4]}</td>
                  <td>${row[5]}</td>
                  <td>${row[6]}</td>
                </tr>
              `
              )
              .join("")}
          </table>
        </body>
      </html>
    `;

    const options = {
      html: htmlContent,
      fileName: "Relatorio_Doacoes",
      directory: "Documents",
    };

    const file = await RNHTMLtoPDF.convert(options);
    await FileViewer.open(file.filePath);
  };

  return (
    <ScrollView>
      <View style={styles.container}>
        <ScrollView horizontal>
          <View>
            <Table borderStyle={{ borderWidth: 1 }}>
              <Row
                data={[
                  "Produto",
                  "Peso",
                  "Quantidade",
                  "Validade",
                  "Descrição",
                  "Recebimento",
                  "Turno",
                  "Ações",
                ]}
                widthArr={widthArr}
                style={styles.head}
                textStyle={styles.textHead}
              />
            </Table>

            <ScrollView style={{ marginTop: -1 }}>
              <Table borderStyle={{ borderWidth: 1 }}>
                {tableData.map((row, index) => (
                  <Row
                    key={index}
                    widthArr={widthArr}
                    style={styles.row}
                    textStyle={styles.text}
                    data={
                      editingIndex === index
                        ? [
                            ...editData.map((cell, i) =>
                              i === 6 ? (
                                <Text key={i}>{cell}</Text>
                              ) : (
                                <TextInput
                                  key={i}
                                  style={styles.input}
                                  value={cell}
                                  onChangeText={(t) => {
                                    const d = [...editData];
                                    d[i] = t;
                                    setEditData(d);
                                  }}
                                />
                              )
                            ),
                            <View style={styles.buttonContainer}>
                              <TouchableOpacity
                                onPress={saveEditing}
                                style={styles.btnSalvar}
                              >
                                <Text style={styles.btnText}>✔</Text>
                              </TouchableOpacity>
                              <TouchableOpacity
                                onPress={cancelEditing}
                                style={styles.btnCancelar}
                              >
                                <Text style={styles.btnText}>✖</Text>
                              </TouchableOpacity>
                            </View>,
                          ]
                        : [
                            ...row,
                            <View style={styles.buttonContainer}>
                              <TouchableOpacity
                                onPress={() => startEditing(index)}
                                style={styles.btnEditar}
                              >
                                <Text style={styles.btnText}>Editar</Text>
                              </TouchableOpacity>
                              <TouchableOpacity
                                onPress={() => deleteRow(index)}
                                style={styles.btnExcluir}
                              >
                                <Text style={styles.btnText}>Excluir</Text>
                              </TouchableOpacity>
                            </View>,
                          ]
                    }
                  />
                ))}
              </Table>
            </ScrollView>
          </View>
        </ScrollView>

        <TouchableOpacity style={styles.pdfButton} onPress={gerarPDF}>
          <Text style={styles.pdfText}>📄 Gerar PDF</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#fff" },
  head: { height: 50, backgroundColor: "#c1f0c1" },
  textHead: { textAlign: "center", fontWeight: "bold" },
  row: { minHeight: 45, backgroundColor: "#fff" },
  text: { textAlign: "center", margin: 6 },
  input: {
    borderWidth: 1,
    borderColor: "#007bff",
    width: "95%",
    textAlign: "center",
    height: 35,
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "center",
  },
  btnEditar: {
    backgroundColor: "#007bff",
    padding: 5,
    marginRight: 4,
  },
  btnExcluir: {
    backgroundColor: "#dc3545",
    padding: 5,
  },
  btnSalvar: {
    backgroundColor: "#28a745",
    padding: 5,
    marginRight: 4,
  },
  btnCancelar: {
    backgroundColor: "#dc3545",
    padding: 5,
  },
  btnText: { color: "#fff", fontSize: 12 },
  pdfButton: {
    marginTop: 15,
    backgroundColor: "#215727",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },
  pdfText: { color: "#fff", fontSize: 18, fontWeight: "bold" },
});
