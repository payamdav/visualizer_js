import {
    SciChartSurface,
    NumericAxis,
    DateTimeNumericAxis,
    EAutoRange,
    EAxisAlignment,
    OhlcDataSeries,
    XyDataSeries,
    XyScatterRenderableSeries,
    FastCandlestickRenderableSeries,
    FastLineRenderableSeries,
    FastLineSegmentRenderableSeries,
    FastColumnRenderableSeries,
    SciChartJsNavyTheme,
    EllipsePointMarker,
    MouseWheelZoomModifier,
    ZoomPanModifier,
    ZoomExtentsModifier,
    CursorModifier,
    LegendModifier,
    LeftAlignedOuterVerticallyStackedAxisLayoutStrategy
} from "scichart";

SciChartSurface.UseCommunityLicense();

const t = [];
const vwap = [];
const v = [];
const np = [];
const nv = [];
const lw_vwap = [];
const npf = [];
const nvf = [];



async function fetchData() {
    const file_url = "./data/files/info_extract_export_data.json";

    const response = await fetch(file_url);
    const data = await response.json();
    // console.log("Fetched data:", data);

    data['export_data_points'].forEach((entry) => {
        t.push(entry.t/1000);
        vwap.push(entry.vwap);
        v.push(entry.v);
        np.push(entry.np);
        nv.push(entry.nv);
        lw_vwap.push(entry.lw_vwap);
        npf.push(entry.npf);
        nvf.push(entry.nvf);
    });

    console.log("Data fetched successfully");
    // console.log({ t, vwap, v, np, nv, lw_vwap, npf, nvf });
}

async function createChart() {
    let sciChartSurface;
    let wasmContext;

    const chart = await SciChartSurface.create("scichart-root", {
        theme: new SciChartJsNavyTheme(),
        title: "Info Extract Data Visualization",
        titleStyle: { fontSize: 18 }
    });
    sciChartSurface = chart.sciChartSurface;
    wasmContext = chart.wasmContext;
    sciChartSurface.layoutManager.leftOuterAxesLayoutStrategy = new LeftAlignedOuterVerticallyStackedAxisLayoutStrategy();

    const xAxis = new DateTimeNumericAxis(wasmContext, { axisTitle: "Time" });
    sciChartSurface.xAxes.add(xAxis);

    const yAxis = new NumericAxis(wasmContext, {
        id: "yAxis",
        axisTitle: "price",
        axisAlignment: EAxisAlignment.Left,
        stackedAxisLength: "70%"
    });
    yAxis.autoRange = EAutoRange.Always;
    sciChartSurface.yAxes.add(yAxis);

    // add second yAxis for volume
    const yAxis2 = new NumericAxis(wasmContext, {
        id: "yAxis2",
        axisTitle: "volume",
        axisAlignment: EAxisAlignment.Left,
    });
    yAxis2.autoRange = EAutoRange.Always;
    sciChartSurface.yAxes.add(yAxis2);

    sciChartSurface.chartModifiers.add(new MouseWheelZoomModifier());
    sciChartSurface.chartModifiers.add(new ZoomPanModifier());
    sciChartSurface.chartModifiers.add(new ZoomExtentsModifier());
    sciChartSurface.chartModifiers.add(new CursorModifier());
    sciChartSurface.chartModifiers.add(new LegendModifier({ showCheckboxes: true }));

    const vwapDataSeries = new XyDataSeries(wasmContext, { xValues: t, yValues: vwap, dataSeriesName: "VWAP", containsNaN: false, isSorted: true });
    const vwapScatterSeries = new XyScatterRenderableSeries(wasmContext, {
        dataSeries: vwapDataSeries,
        pointMarker: new EllipsePointMarker(wasmContext, {
            width: 2,
            height: 2,
            fill: "Yellow",
            stroke: "Yellow",
            strokeThickness: 1
        }),
        antiAliasing: true
    });
    sciChartSurface.renderableSeries.add(vwapScatterSeries);

    const lwVwapDataSeries = new XyDataSeries(wasmContext, { xValues: t, yValues: lw_vwap, dataSeriesName: "LW_VWAP", containsNaN: false, isSorted: true });
    const lwVwapLineSeries = new FastLineRenderableSeries(wasmContext, {
        dataSeries: lwVwapDataSeries,
        stroke: "Cyan",
        strokeThickness: 2,
        antiAliasing: true
    });
    sciChartSurface.renderableSeries.add(lwVwapLineSeries);

    const volumeDataSeries = new XyDataSeries(wasmContext, { xValues: t, yValues: v, dataSeriesName: "Volume", containsNaN: false, isSorted: true });
    const volumeColumnSeries = new FastColumnRenderableSeries(wasmContext, {
        dataSeries: volumeDataSeries,
        fill: "rgba(0, 255, 0, 0.5)",
        stroke: "green",
        strokeThickness: 1,
        yAxisId: "yAxis2",
        antiAliasing: true
    });
    sciChartSurface.renderableSeries.add(volumeColumnSeries);



}

async function createChart2() {
    let sciChartSurface;
    let wasmContext;

    const chart = await SciChartSurface.create("scichart-root-2", {
        theme: new SciChartJsNavyTheme(),
        title: "Info Extract Data Visualization",
        titleStyle: { fontSize: 18 }
    });
    sciChartSurface = chart.sciChartSurface;
    wasmContext = chart.wasmContext;
    sciChartSurface.layoutManager.leftOuterAxesLayoutStrategy = new LeftAlignedOuterVerticallyStackedAxisLayoutStrategy();

    const xAxis = new DateTimeNumericAxis(wasmContext, { axisTitle: "Time" });
    sciChartSurface.xAxes.add(xAxis);

    const yAxis = new NumericAxis(wasmContext, {
        id: "yAxis",
        axisTitle: "price",
        axisAlignment: EAxisAlignment.Left,
        stackedAxisLength: "70%"
    });
    yAxis.autoRange = EAutoRange.Always;
    sciChartSurface.yAxes.add(yAxis);

    // add second yAxis for volume
    const yAxis2 = new NumericAxis(wasmContext, {
        id: "yAxis2",
        axisTitle: "volume",
        axisAlignment: EAxisAlignment.Left,
    });
    yAxis2.autoRange = EAutoRange.Always;
    sciChartSurface.yAxes.add(yAxis2);

    sciChartSurface.chartModifiers.add(new MouseWheelZoomModifier());
    sciChartSurface.chartModifiers.add(new ZoomPanModifier());
    sciChartSurface.chartModifiers.add(new ZoomExtentsModifier());
    sciChartSurface.chartModifiers.add(new CursorModifier());
    sciChartSurface.chartModifiers.add(new LegendModifier({ showCheckboxes: true }));

    const vwapDataSeries = new XyDataSeries(wasmContext, { xValues: t, yValues: np, dataSeriesName: "np", containsNaN: false, isSorted: true });
    const vwapScatterSeries = new XyScatterRenderableSeries(wasmContext, {
        dataSeries: vwapDataSeries,
        pointMarker: new EllipsePointMarker(wasmContext, {
            width: 2,
            height: 2,
            fill: "Yellow",
            stroke: "Yellow",
            strokeThickness: 1
        }),
        antiAliasing: true
    });
    sciChartSurface.renderableSeries.add(vwapScatterSeries);

    const volumeDataSeries = new XyDataSeries(wasmContext, { xValues: t, yValues: nv, dataSeriesName: "nv", containsNaN: false, isSorted: true });
    const volumeColumnSeries = new FastColumnRenderableSeries(wasmContext, {
        dataSeries: volumeDataSeries,
        fill: "rgba(0, 255, 0, 0.5)",
        stroke: "green",
        strokeThickness: 1,
        yAxisId: "yAxis2",
        antiAliasing: true
    });
    sciChartSurface.renderableSeries.add(volumeColumnSeries);



}


async function run() {
    await fetchData();
    await createChart();
    await createChart2();

}

run();
