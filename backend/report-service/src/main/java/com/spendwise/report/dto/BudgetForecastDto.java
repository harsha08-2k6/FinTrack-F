package com.spendwise.report.dto;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

/**
 * Data Transfer Object for Average-Based Financial Prediction & Forecasting.
 * Replaces old assumption-based calculations with database-backed historical averages.
 */
public class BudgetForecastDto {

    // Financial cycle metadata
    private String financialYear;
    private String nextFinancialYear;
    private int historicalMonths = 6;
    private int futureMonths = 6;
    private boolean hasSufficientData = false;
    private String statusMessage;

    // Average-based calculations (Income, Expense, Net)
    private BigDecimal averageMonthlyIncome = BigDecimal.ZERO;
    private BigDecimal averageMonthlyExpenses = BigDecimal.ZERO;
    private BigDecimal averageMonthlyNetBalance = BigDecimal.ZERO;

    private BigDecimal predictedFutureIncome = BigDecimal.ZERO;
    private BigDecimal predictedFutureExpenses = BigDecimal.ZERO;
    private BigDecimal predictedNetBalance = BigDecimal.ZERO;

    // Actual historical totals
    private BigDecimal totalHistoricalIncome = BigDecimal.ZERO;
    private BigDecimal totalHistoricalExpenses = BigDecimal.ZERO;
    private BigDecimal currentYearActualExpenses = BigDecimal.ZERO;
    private BigDecimal previousYearExpenses = BigDecimal.ZERO;
    private BigDecimal currentYearAllocatedBudget = BigDecimal.ZERO;

    // Growth and contingency (optional adjustments on top of base average)
    private BigDecimal historicalGrowthRate = BigDecimal.ZERO;
    private BigDecimal expectedGrowthRate = BigDecimal.ZERO;
    private BigDecimal contingencyPercentage = BigDecimal.ZERO;
    private BigDecimal contingencyReserve = BigDecimal.ZERO;
    private BigDecimal recommendedNextYearBudget = BigDecimal.ZERO;
    private BigDecimal predictedNextYearExpenses = BigDecimal.ZERO;
    private BigDecimal expectedBudgetIncreasePercentage = BigDecimal.ZERO;

    private String scenario = "PREDICTION_AVERAGE";
    private String dataQuality = "ACTUAL_DATABASE_RECORDS";

    // Informational notes
    private List<String> predictionMethodology = new ArrayList<>();
    private List<String> forecastAssumptions = new ArrayList<>(); // backwards compatibility alias

    // Breakdowns
    private List<DepartmentForecastItem> departmentForecasts = new ArrayList<>();
    private List<CategoryPredictionItem> categoryPredictions = new ArrayList<>();
    private List<MonthlyForecastItem> monthlyForecasts = new ArrayList<>();
    private List<HistoricalVsPredictedItem> timeline = new ArrayList<>();

    public BudgetForecastDto() {}

    // Static nested classes
    public static class CategoryPredictionItem {
        private Long categoryId;
        private String categoryName;
        private BigDecimal historicalTotal = BigDecimal.ZERO;
        private BigDecimal averageMonthlyExpense = BigDecimal.ZERO;
        private BigDecimal predictedFutureExpense = BigDecimal.ZERO;
        private BigDecimal percentageOfTotal = BigDecimal.ZERO;

        public CategoryPredictionItem() {}

        public CategoryPredictionItem(Long categoryId, String categoryName, BigDecimal historicalTotal, BigDecimal averageMonthlyExpense, BigDecimal predictedFutureExpense, BigDecimal percentageOfTotal) {
            this.categoryId = categoryId;
            this.categoryName = categoryName;
            this.historicalTotal = historicalTotal;
            this.averageMonthlyExpense = averageMonthlyExpense;
            this.predictedFutureExpense = predictedFutureExpense;
            this.percentageOfTotal = percentageOfTotal;
        }

        public Long getCategoryId() { return categoryId; }
        public void setCategoryId(Long categoryId) { this.categoryId = categoryId; }
        public String getCategoryName() { return categoryName; }
        public void setCategoryName(String categoryName) { this.categoryName = categoryName; }
        public BigDecimal getHistoricalTotal() { return historicalTotal; }
        public void setHistoricalTotal(BigDecimal historicalTotal) { this.historicalTotal = historicalTotal; }
        public BigDecimal getAverageMonthlyExpense() { return averageMonthlyExpense; }
        public void setAverageMonthlyExpense(BigDecimal averageMonthlyExpense) { this.averageMonthlyExpense = averageMonthlyExpense; }
        public BigDecimal getPredictedFutureExpense() { return predictedFutureExpense; }
        public void setPredictedFutureExpense(BigDecimal predictedFutureExpense) { this.predictedFutureExpense = predictedFutureExpense; }
        public BigDecimal getPercentageOfTotal() { return percentageOfTotal; }
        public void setPercentageOfTotal(BigDecimal percentageOfTotal) { this.percentageOfTotal = percentageOfTotal; }
    }

    public static class DepartmentForecastItem {
        private Long departmentId;
        private String departmentName;
        private BigDecimal currentYearBudget = BigDecimal.ZERO;
        private BigDecimal currentYearActualExpenses = BigDecimal.ZERO;
        private BigDecimal averageMonthlyExpense = BigDecimal.ZERO;
        private BigDecimal historicalGrowthRate = BigDecimal.ZERO;
        private BigDecimal predictedNextYearExpenses = BigDecimal.ZERO;
        private BigDecimal contingencyReserve = BigDecimal.ZERO;
        private BigDecimal recommendedBudget = BigDecimal.ZERO;
        private BigDecimal budgetIncreasePercentage = BigDecimal.ZERO;

        public DepartmentForecastItem() {}

        public DepartmentForecastItem(Long departmentId, String departmentName, BigDecimal currentYearBudget, BigDecimal currentYearActualExpenses, BigDecimal averageMonthlyExpense, BigDecimal historicalGrowthRate, BigDecimal predictedNextYearExpenses, BigDecimal contingencyReserve, BigDecimal recommendedBudget, BigDecimal budgetIncreasePercentage) {
            this.departmentId = departmentId;
            this.departmentName = departmentName;
            this.currentYearBudget = currentYearBudget;
            this.currentYearActualExpenses = currentYearActualExpenses;
            this.averageMonthlyExpense = averageMonthlyExpense;
            this.historicalGrowthRate = historicalGrowthRate;
            this.predictedNextYearExpenses = predictedNextYearExpenses;
            this.contingencyReserve = contingencyReserve;
            this.recommendedBudget = recommendedBudget;
            this.budgetIncreasePercentage = budgetIncreasePercentage;
        }

        public Long getDepartmentId() { return departmentId; }
        public void setDepartmentId(Long departmentId) { this.departmentId = departmentId; }
        public String getDepartmentName() { return departmentName; }
        public void setDepartmentName(String departmentName) { this.departmentName = departmentName; }
        public BigDecimal getCurrentYearBudget() { return currentYearBudget; }
        public void setCurrentYearBudget(BigDecimal currentYearBudget) { this.currentYearBudget = currentYearBudget; }
        public BigDecimal getCurrentYearActualExpenses() { return currentYearActualExpenses; }
        public void setCurrentYearActualExpenses(BigDecimal currentYearActualExpenses) { this.currentYearActualExpenses = currentYearActualExpenses; }
        public BigDecimal getAverageMonthlyExpense() { return averageMonthlyExpense; }
        public void setAverageMonthlyExpense(BigDecimal averageMonthlyExpense) { this.averageMonthlyExpense = averageMonthlyExpense; }
        public BigDecimal getHistoricalGrowthRate() { return historicalGrowthRate; }
        public void setHistoricalGrowthRate(BigDecimal historicalGrowthRate) { this.historicalGrowthRate = historicalGrowthRate; }
        public BigDecimal getPredictedNextYearExpenses() { return predictedNextYearExpenses; }
        public void setPredictedNextYearExpenses(BigDecimal predictedNextYearExpenses) { this.predictedNextYearExpenses = predictedNextYearExpenses; }
        public BigDecimal getContingencyReserve() { return contingencyReserve; }
        public void setContingencyReserve(BigDecimal contingencyReserve) { this.contingencyReserve = contingencyReserve; }
        public BigDecimal getRecommendedBudget() { return recommendedBudget; }
        public void setRecommendedBudget(BigDecimal recommendedBudget) { this.recommendedBudget = recommendedBudget; }
        public BigDecimal getBudgetIncreasePercentage() { return budgetIncreasePercentage; }
        public void setBudgetIncreasePercentage(BigDecimal budgetIncreasePercentage) { this.budgetIncreasePercentage = budgetIncreasePercentage; }
    }

    public static class MonthlyForecastItem {
        private String month;
        private String monthName;
        private BigDecimal historicalActual = BigDecimal.ZERO;
        private BigDecimal currentYearActual = BigDecimal.ZERO;
        private BigDecimal predictedNextYear = BigDecimal.ZERO;
        private boolean isPredicted = false;

        public MonthlyForecastItem() {}

        public MonthlyForecastItem(String month, String monthName, BigDecimal historicalActual, BigDecimal currentYearActual, BigDecimal predictedNextYear, boolean isPredicted) {
            this.month = month;
            this.monthName = monthName;
            this.historicalActual = historicalActual;
            this.currentYearActual = currentYearActual;
            this.predictedNextYear = predictedNextYear;
            this.isPredicted = isPredicted;
        }

        public String getMonth() { return month; }
        public void setMonth(String month) { this.month = month; }
        public String getMonthName() { return monthName; }
        public void setMonthName(String monthName) { this.monthName = monthName; }
        public BigDecimal getHistoricalActual() { return historicalActual; }
        public void setHistoricalActual(BigDecimal historicalActual) { this.historicalActual = historicalActual; }
        public BigDecimal getCurrentYearActual() { return currentYearActual; }
        public void setCurrentYearActual(BigDecimal currentYearActual) { this.currentYearActual = currentYearActual; }
        public BigDecimal getPredictedNextYear() { return predictedNextYear; }
        public void setPredictedNextYear(BigDecimal predictedNextYear) { this.predictedNextYear = predictedNextYear; }
        public boolean isPredicted() { return isPredicted; }
        public void setPredicted(boolean predicted) { isPredicted = predicted; }
    }

    public static class HistoricalVsPredictedItem {
        private String period; // e.g. "2026-05"
        private String label;
        private BigDecimal actualIncome = BigDecimal.ZERO;
        private BigDecimal actualExpenses = BigDecimal.ZERO;
        private BigDecimal actualNet = BigDecimal.ZERO;
        private BigDecimal predictedIncome = BigDecimal.ZERO;
        private BigDecimal predictedExpenses = BigDecimal.ZERO;
        private BigDecimal predictedNet = BigDecimal.ZERO;
        private boolean isForecast = false;

        public HistoricalVsPredictedItem() {}

        public HistoricalVsPredictedItem(String period, String label, BigDecimal actualIncome, BigDecimal actualExpenses, BigDecimal actualNet, BigDecimal predictedIncome, BigDecimal predictedExpenses, BigDecimal predictedNet, boolean isForecast) {
            this.period = period;
            this.label = label;
            this.actualIncome = actualIncome;
            this.actualExpenses = actualExpenses;
            this.actualNet = actualNet;
            this.predictedIncome = predictedIncome;
            this.predictedExpenses = predictedExpenses;
            this.predictedNet = predictedNet;
            this.isForecast = isForecast;
        }

        public String getPeriod() { return period; }
        public void setPeriod(String period) { this.period = period; }
        public String getLabel() { return label; }
        public void setLabel(String label) { this.label = label; }
        public BigDecimal getActualIncome() { return actualIncome; }
        public void setActualIncome(BigDecimal actualIncome) { this.actualIncome = actualIncome; }
        public BigDecimal getActualExpenses() { return actualExpenses; }
        public void setActualExpenses(BigDecimal actualExpenses) { this.actualExpenses = actualExpenses; }
        public BigDecimal getActualNet() { return actualNet; }
        public void setActualNet(BigDecimal actualNet) { this.actualNet = actualNet; }
        public BigDecimal getPredictedIncome() { return predictedIncome; }
        public void setPredictedIncome(BigDecimal predictedIncome) { this.predictedIncome = predictedIncome; }
        public BigDecimal getPredictedExpenses() { return predictedExpenses; }
        public void setPredictedExpenses(BigDecimal predictedExpenses) { this.predictedExpenses = predictedExpenses; }
        public BigDecimal getPredictedNet() { return predictedNet; }
        public void setPredictedNet(BigDecimal predictedNet) { this.predictedNet = predictedNet; }
        public boolean isForecast() { return isForecast; }
        public void setForecast(boolean forecast) { isForecast = forecast; }
    }

    // Getters and Setters
    public String getFinancialYear() { return financialYear; }
    public void setFinancialYear(String financialYear) { this.financialYear = financialYear; }

    public String getNextFinancialYear() { return nextFinancialYear; }
    public void setNextFinancialYear(String nextFinancialYear) { this.nextFinancialYear = nextFinancialYear; }

    public int getHistoricalMonths() { return historicalMonths; }
    public void setHistoricalMonths(int historicalMonths) { this.historicalMonths = historicalMonths; }

    public int getFutureMonths() { return futureMonths; }
    public void setFutureMonths(int futureMonths) { this.futureMonths = futureMonths; }

    public boolean isHasSufficientData() { return hasSufficientData; }
    public void setHasSufficientData(boolean hasSufficientData) { this.hasSufficientData = hasSufficientData; }

    public String getStatusMessage() { return statusMessage; }
    public void setStatusMessage(String statusMessage) { this.statusMessage = statusMessage; }

    public BigDecimal getAverageMonthlyIncome() { return averageMonthlyIncome; }
    public void setAverageMonthlyIncome(BigDecimal averageMonthlyIncome) { this.averageMonthlyIncome = averageMonthlyIncome; }

    public BigDecimal getAverageMonthlyExpenses() { return averageMonthlyExpenses; }
    public void setAverageMonthlyExpenses(BigDecimal averageMonthlyExpenses) { this.averageMonthlyExpenses = averageMonthlyExpenses; }

    public BigDecimal getAverageMonthlyNetBalance() { return averageMonthlyNetBalance; }
    public void setAverageMonthlyNetBalance(BigDecimal averageMonthlyNetBalance) { this.averageMonthlyNetBalance = averageMonthlyNetBalance; }

    public BigDecimal getPredictedFutureIncome() { return predictedFutureIncome; }
    public void setPredictedFutureIncome(BigDecimal predictedFutureIncome) { this.predictedFutureIncome = predictedFutureIncome; }

    public BigDecimal getPredictedFutureExpenses() { return predictedFutureExpenses; }
    public void setPredictedFutureExpenses(BigDecimal predictedFutureExpenses) { this.predictedFutureExpenses = predictedFutureExpenses; }

    public BigDecimal getPredictedNetBalance() { return predictedNetBalance; }
    public void setPredictedNetBalance(BigDecimal predictedNetBalance) { this.predictedNetBalance = predictedNetBalance; }

    public BigDecimal getTotalHistoricalIncome() { return totalHistoricalIncome; }
    public void setTotalHistoricalIncome(BigDecimal totalHistoricalIncome) { this.totalHistoricalIncome = totalHistoricalIncome; }

    public BigDecimal getTotalHistoricalExpenses() { return totalHistoricalExpenses; }
    public void setTotalHistoricalExpenses(BigDecimal totalHistoricalExpenses) { this.totalHistoricalExpenses = totalHistoricalExpenses; }

    public BigDecimal getCurrentYearActualExpenses() { return currentYearActualExpenses; }
    public void setCurrentYearActualExpenses(BigDecimal currentYearActualExpenses) { this.currentYearActualExpenses = currentYearActualExpenses; }

    public BigDecimal getPreviousYearExpenses() { return previousYearExpenses; }
    public void setPreviousYearExpenses(BigDecimal previousYearExpenses) { this.previousYearExpenses = previousYearExpenses; }

    public BigDecimal getCurrentYearAllocatedBudget() { return currentYearAllocatedBudget; }
    public void setCurrentYearAllocatedBudget(BigDecimal currentYearAllocatedBudget) { this.currentYearAllocatedBudget = currentYearAllocatedBudget; }

    public BigDecimal getHistoricalGrowthRate() { return historicalGrowthRate; }
    public void setHistoricalGrowthRate(BigDecimal historicalGrowthRate) { this.historicalGrowthRate = historicalGrowthRate; }

    public BigDecimal getExpectedGrowthRate() { return expectedGrowthRate; }
    public void setExpectedGrowthRate(BigDecimal expectedGrowthRate) { this.expectedGrowthRate = expectedGrowthRate; }

    public BigDecimal getContingencyPercentage() { return contingencyPercentage; }
    public void setContingencyPercentage(BigDecimal contingencyPercentage) { this.contingencyPercentage = contingencyPercentage; }

    public BigDecimal getContingencyReserve() { return contingencyReserve; }
    public void setContingencyReserve(BigDecimal contingencyReserve) { this.contingencyReserve = contingencyReserve; }

    public BigDecimal getRecommendedNextYearBudget() { return recommendedNextYearBudget; }
    public void setRecommendedNextYearBudget(BigDecimal recommendedNextYearBudget) { this.recommendedNextYearBudget = recommendedNextYearBudget; }

    public BigDecimal getPredictedNextYearExpenses() { return predictedNextYearExpenses; }
    public void setPredictedNextYearExpenses(BigDecimal predictedNextYearExpenses) { this.predictedNextYearExpenses = predictedNextYearExpenses; }

    public BigDecimal getExpectedBudgetIncreasePercentage() { return expectedBudgetIncreasePercentage; }
    public void setExpectedBudgetIncreasePercentage(BigDecimal expectedBudgetIncreasePercentage) { this.expectedBudgetIncreasePercentage = expectedBudgetIncreasePercentage; }

    public String getScenario() { return scenario; }
    public void setScenario(String scenario) { this.scenario = scenario; }

    public String getDataQuality() { return dataQuality; }
    public void setDataQuality(String dataQuality) { this.dataQuality = dataQuality; }

    public List<String> getPredictionMethodology() { return predictionMethodology; }
    public void setPredictionMethodology(List<String> predictionMethodology) { this.predictionMethodology = predictionMethodology; }

    public List<String> getForecastAssumptions() { return predictionMethodology; }
    public void setForecastAssumptions(List<String> forecastAssumptions) { this.predictionMethodology = forecastAssumptions; }

    public List<DepartmentForecastItem> getDepartmentForecasts() { return departmentForecasts; }
    public void setDepartmentForecasts(List<DepartmentForecastItem> departmentForecasts) { this.departmentForecasts = departmentForecasts; }

    public List<CategoryPredictionItem> getCategoryPredictions() { return categoryPredictions; }
    public void setCategoryPredictions(List<CategoryPredictionItem> categoryPredictions) { this.categoryPredictions = categoryPredictions; }

    public List<MonthlyForecastItem> getMonthlyForecasts() { return monthlyForecasts; }
    public void setMonthlyForecasts(List<MonthlyForecastItem> monthlyForecasts) { this.monthlyForecasts = monthlyForecasts; }

    public List<HistoricalVsPredictedItem> getTimeline() { return timeline; }
    public void setTimeline(List<HistoricalVsPredictedItem> timeline) { this.timeline = timeline; }
}
