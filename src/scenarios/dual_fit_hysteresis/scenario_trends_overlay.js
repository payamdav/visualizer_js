import {
    SciChartSurface,
    NumericAxis,
    DateTimeNumericAxis,
    EAutoRange,
    XyDataSeries,
    FastLineRenderableSeries,
    SciChartJsNavyTheme,
    MouseWheelZoomModifier,
    ZoomPanModifier,
    ZoomExtentsModifier,
    CursorModifier,
    LegendModifier
} from "scichart";

SciChartSurface.UseCommunityLicense();

let points = [];
let segments = [];

async function fetchData(symbol = "btcusdt") {
    const file_url = `./data/files/dual_fit_hysteresis_detector_trends_${symbol}.json`;

    const response = await fetch(file_url);
    const data = await response.json();

    points = data.points || [];
    segments = data.segments || [];

    console.log("Dual Fit data fetched successfully");
    console.log(`Loaded ${points.length} points and ${segments.length} segments for ${symbol}`);
}

async function createChart() {
    const chart = await SciChartSurface.create("scichart-root", {
        theme: new SciChartJsNavyTheme(),
        title: "Dual Fit Hysteresis - Trends Overlay",
        titleStyle: { fontSize: 18 }
    });

    const { sciChartSurface, wasmContext } = chart;

    // Configure X Axis (timestamps)
    const xAxis = new DateTimeNumericAxis(wasmContext, {
        axisTitle: "Time"
    });
    sciChartSurface.xAxes.add(xAxis);

    // Configure Y Axis (price)
    const yAxis = new NumericAxis(wasmContext, {
        axisTitle: "Price",
        autoRange: EAutoRange.Always,
        labelPrecision: 6
    });
    sciChartSurface.yAxes.add(yAxis);

    // Add chart modifiers for interactivity
    sciChartSurface.chartModifiers.add(new MouseWheelZoomModifier());
    sciChartSurface.chartModifiers.add(new ZoomPanModifier());
    sciChartSurface.chartModifiers.add(new ZoomExtentsModifier());
    sciChartSurface.chartModifiers.add(new CursorModifier());
    sciChartSurface.chartModifiers.add(new LegendModifier({ showCheckboxes: true }));

    // Step B: Construct Raw Price Series
    const rawT = points.map(pt => pt.t / 1000);  // Convert ms to seconds for DateTimeNumericAxis
    const rawP = points.map(pt => pt.p);

    const rawPriceDataSeries = new XyDataSeries(wasmContext, {
        xValues: rawT,
        yValues: rawP,
        dataSeriesName: "Raw Price",
        containsNaN: false,
        isSorted: true
    });

    const rawPriceSeries = new FastLineRenderableSeries(wasmContext, {
        dataSeries: rawPriceDataSeries,
        stroke: "rgba(255, 255, 255, 0.5)",
        strokeThickness: 1,
        antiAliasing: true
    });
    sciChartSurface.renderableSeries.add(rawPriceSeries);

    // Step C: Construct Trend Line Series (De-Normalization with NaN Gap technique)
    // The C++ engine normalizes: time in seconds, price in basis points (bps)
    // global_slope is in bps/sec, global_intercept is in bps
    // To de-normalize: price = start_price * (1 + normalized_price / 10000)
    const trendX = [];
    const trendY = [];

    segments.forEach((seg) => {
        // Get parameters from segment
        const ts1 = seg.ts1;              // Start timestamp (ms)
        const ts2 = seg.ts2;              // End timestamp (ms)
        const startPrice = seg.start_price;
        const globalSlope = seg.global_slope;         // bps/sec
        const globalIntercept = seg.global_intercept; // bps

        // Calculate Start Point (x_normalized = 0)
        const x_start = ts1 / 1000;  // Convert ms to seconds for DateTimeNumericAxis
        const y_start_normalized = globalIntercept;  // slope * 0 + intercept
        const y_start = startPrice * (1 + y_start_normalized / 10000);

        // Calculate End Point
        const x_end = ts2 / 1000;  // Convert ms to seconds for DateTimeNumericAxis
        const durationSec = (ts2 - ts1) / 1000;  // Duration in seconds
        const y_end_normalized = globalSlope * durationSec + globalIntercept;
        const y_end = startPrice * (1 + y_end_normalized / 10000);

        // Push Start Point
        trendX.push(x_start);
        trendY.push(y_start);

        // Push End Point
        trendX.push(x_end);
        trendY.push(y_end);

        // Push NaN to break the line before the next segment
        trendX.push(NaN);
        trendY.push(NaN);
    });

    const trendDataSeries = new XyDataSeries(wasmContext, {
        xValues: trendX,
        yValues: trendY,
        dataSeriesName: "Detected Trends",
        containsNaN: true,
        isSorted: false
    });

    const trendLineSeries = new FastLineRenderableSeries(wasmContext, {
        dataSeries: trendDataSeries,
        stroke: "Cyan",
        strokeThickness: 2,
        antiAliasing: true
    });
    sciChartSurface.renderableSeries.add(trendLineSeries);

    console.log("Chart created with", rawT.length, "raw points and", segments.length, "trend lines");
}

export async function run(symbol = "btcusdt") {
    await fetchData(symbol);
    await createChart();
}

run();
