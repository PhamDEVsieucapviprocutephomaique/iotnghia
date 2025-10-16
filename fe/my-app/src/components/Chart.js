import React, { useState, useEffect } from "react";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import "../components/Chartscss.scss";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const Chart = ({ isDarkMode = true }) => {
  // Mặc định isDarkMode = true để áp dụng theme tối/lạnh
  const [sensorData, setSensorData] = useState({
    labels: [],
    light: [],
    temperature: [],
    humidity: [],
  });

  // Định nghĩa các màu sắc mới cho Dark/Cool Theme
  const COLOR_TEXT_LIGHT = "#f0f6f9"; // Trắng lạnh (Text/Axis Ticks)
  const COLOR_GRID_LINE = "rgba(255, 255, 255, 0.15)"; // Đường lưới sáng hơn
  const COLOR_BG_TOOLTIP = "rgba(0, 0, 0, 0.85)"; // Nền Tooltip đậm hơn

  // Các màu sắc của Line Chart
  const COLOR_LIGHT_LINE = "#f1c40f"; // Vàng Ánh sáng (Giữ nguyên từ Header Item)
  const COLOR_TEMP_LINE = "#e74c3c"; // Đỏ Sâu (Giữ nguyên từ Header Item)
  const COLOR_HUMIDITY_LINE = "#00e6e6"; // Electric Cyan (Màu nhấn mới)

  useEffect(() => {
    const fetchChartData = async () => {
      try {
        // Gán cứng URL để dễ test/deploy, nhưng nên dùng biến môi trường
        const res = await fetch("http://192.168.70.133:8000/api/datasensor/");
        const allData = await res.json();

        const latestData = allData
          .sort((a, b) => b.id - a.id)
          .slice(0, 20)
          .reverse();

        setSensorData({
          labels: latestData.map((item) =>
            new Date(item.time).toLocaleTimeString()
          ),
          light: latestData.map((item) => item.light),
          temperature: latestData.map((item) => item.temperature),
          humidity: latestData.map((item) => item.humidity),
        });
      } catch (err) {
        console.error("Error fetching chart data:", err);
      }
    };

    fetchChartData();
    const interval = setInterval(fetchChartData, 5000);
    return () => clearInterval(interval);
  }, []);

  const chartData = {
    labels: sensorData.labels,
    datasets: [
      {
        label: "LIGHT",
        data: sensorData.light,
        // THAY ĐỔI: Màu line sắc nét hơn
        borderColor: COLOR_LIGHT_LINE,
        backgroundColor: "rgba(241, 196, 15, 0.1)", // Background sáng nhẹ
        borderWidth: 3, // Đường line đậm hơn
        fill: true,
        tension: 0.4,
        pointBackgroundColor: COLOR_LIGHT_LINE,
        pointBorderColor: "#fff",
        pointBorderWidth: 2,
        pointRadius: 5, // Điểm lớn hơn
        pointHoverRadius: 8, // Hiệu ứng hover nổi bật
        yAxisID: "y",
      },
      {
        label: "Temperature",
        data: sensorData.temperature,
        // THAY ĐỔI: Màu line sắc nét hơn
        borderColor: COLOR_TEMP_LINE,
        backgroundColor: "rgba(231, 76, 60, 0.1)",
        borderWidth: 3,
        fill: false,
        tension: 0.4,
        pointBackgroundColor: COLOR_TEMP_LINE,
        pointBorderColor: "#fff",
        pointBorderWidth: 2,
        pointRadius: 5,
        pointHoverRadius: 8,
        yAxisID: "y1",
      },
      {
        label: "Humidity",
        data: sensorData.humidity,
        // THAY ĐỔI: Màu line Electric Cyan
        borderColor: COLOR_HUMIDITY_LINE,
        backgroundColor: "rgba(0, 230, 230, 0.1)",
        borderWidth: 3,
        fill: false,
        tension: 0.4,
        pointBackgroundColor: COLOR_HUMIDITY_LINE,
        pointBorderColor: "#fff",
        pointBorderWidth: 2,
        pointRadius: 5,
        pointHoverRadius: 8,
        yAxisID: "y1",
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    animation: false,
    transitions: {
      active: { animation: { duration: 0 } },
      resize: { animation: { duration: 0 } },
      show: { animation: { duration: 0 } },
      hide: { animation: { duration: 0 } },
    },
    plugins: {
      legend: {
        position: "top",
        labels: {
          // THAY ĐỔI: Sử dụng màu trắng lạnh
          color: COLOR_TEXT_LIGHT,
          font: { size: 14, weight: "bold" },
          padding: 20, // Khoảng cách lớn hơn
        },
      },
      title: {
        display: true,
        text: "BIỂU ĐỒ TRỰC QUAN HÓA THỜI GIAN THỰC",
        // THAY ĐỔI: Sử dụng màu trắng lạnh
        color: COLOR_TEXT_LIGHT,
        font: { size: 18, weight: "bold" },
        padding: 20,
      },
      tooltip: {
        backgroundColor: COLOR_BG_TOOLTIP,
        titleColor: COLOR_TEXT_LIGHT,
        bodyColor: COLOR_TEXT_LIGHT,
        callbacks: {
          label: (context) => {
            const label = context.dataset.label || "";
            if (label.includes("Temperature"))
              return `${label}: ${context.raw}°C`;
            if (label.includes("Humidity")) return `${label}: ${context.raw}%`;
            return `${label}: ${context.raw}`;
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        position: "left",
        title: {
          display: true,
          text: "Ánh sáng (lux)",
          color: COLOR_LIGHT_LINE, // Màu Title theo màu line
          font: { size: 14, weight: "bold" },
        },
        grid: {
          color: COLOR_GRID_LINE, // Đường lưới sáng
          borderDash: [5, 5], // Đường đứt nét nhẹ
        },
        ticks: {
          color: COLOR_LIGHT_LINE, // Màu ticks theo màu line
          font: { size: 12 },
        },
      },
      y1: {
        beginAtZero: true,
        position: "right",
        title: {
          display: true,
          text: "Nhiệt độ (°C) / Độ ẩm (%)",
          color: COLOR_HUMIDITY_LINE, // Màu Title theo màu nhấn
          font: { size: 14, weight: "bold" },
        },
        grid: {
          drawOnChartArea: false,
          color: COLOR_GRID_LINE,
        },
        ticks: {
          color: COLOR_HUMIDITY_LINE, // Màu ticks theo màu nhấn
          font: { size: 12 },
        },
      },
      x: {
        grid: {
          color: COLOR_GRID_LINE,
        },
        ticks: {
          color: COLOR_TEXT_LIGHT, // Ticks màu trắng lạnh
          maxTicksLimit: 10, // Giảm số lượng ticks trên trục X
          font: { size: 11 },
        },
        title: {
          display: true,
          text: "TIME",
          color: COLOR_TEXT_LIGHT,
          font: { size: 14, weight: "bold" },
        },
      },
    },
    interaction: { intersect: false, mode: "index" },
  };

  return (
    <div style={{ width: "100%", height: "500px", padding: "10px" }}>
      <Line data={chartData} options={chartOptions} />
    </div>
  );
};

export default Chart;
