# The four ggplot2/pheatmap charts, written to outputs/r/.
# Run from the project root: Rscript r/charts.R
library(readr)
library(ggplot2)
library(pheatmap)

data_dir <- file.path("data", "processed")
out_dir <- file.path("outputs", "r")
dir.create(out_dir, showWarnings = FALSE, recursive = TRUE)

# Shared with the Python script and the dashboard
palay_green <- "#3f7d3a"
grain_gold <- "#c99a2e"
crop_colours <- c(Palay = palay_green, Corn = grain_gold)
island_colours <- c(Luzon = "#3f7d3a", Visayas = "#b5543c", Mindanao = "#4a6f8a")
el_nino <- data.frame(start = c(2015, 2019, 2023) - 0.5, end = c(2016, 2019, 2024) + 0.5)
width_in <- 10
height_in <- 6.5
dpi <- 150

labels <- c(
  rain_annual_mm = "Annual rainfall", rain_wet_mm = "Wet-season rainfall", tmean_c = "Mean temp",
  tmax_c = "Max temp", et0_annual_mm = "Ref. evapotranspiration", radiation_mj = "Solar radiation",
  rh_pct = "Relative humidity", soil_moisture = "Soil moisture", soil_ph = "Soil pH",
  soil_clay_pct = "Clay", soil_sand_pct = "Sand", soil_soc_gkg = "Organic carbon",
  soil_cec = "CEC", palay_yield = "Palay yield", corn_yield = "Corn yield"
)

panel <- read_csv(file.path(data_dir, "crop_panel.csv"), show_col_types = FALSE)
province_year <- read_csv(file.path(data_dir, "province_year.csv"), show_col_types = FALSE)
profile_z <- read_csv(file.path(data_dir, "province_profile_z.csv"), show_col_types = FALSE)

theme_set(theme_minimal(base_size = 13))

# Scatterplot: wet-season rainfall vs yield, with a linear fit per crop
scatter <- ggplot(panel, aes(rain_wet_mm, yield_t_ha, colour = crop, shape = crop)) +
  geom_point(size = 2.4, alpha = 0.8) +
  geom_smooth(method = "lm", formula = y ~ x, linewidth = 1, fill = "grey80") +
  scale_colour_manual(values = crop_colours) +
  labs(title = "Wet-season rainfall vs yield, 16 provinces, 2015-2024",
       x = "Wet-season rainfall, Jun-Nov (mm)", y = "Yield (t/ha)", colour = "Crop", shape = "Crop")
ggsave(file.path(out_dir, "scatter_rain_yield.png"), scatter, width = width_in, height = height_in, dpi = dpi, bg = "white")

# Line plot: mean yield per island group per year, El Nino years shaded
trend <- aggregate(yield_t_ha ~ crop + island_group + year, data = panel, FUN = mean)
trend$crop <- factor(trend$crop, levels = c("Palay", "Corn"))
trend$island_group <- factor(trend$island_group, levels = names(island_colours))
line <- ggplot(trend, aes(year, yield_t_ha, colour = island_group)) +
  geom_rect(data = el_nino, aes(xmin = start, xmax = end, ymin = -Inf, ymax = Inf),
            inherit.aes = FALSE, fill = grain_gold, alpha = 0.18) +
  geom_line(linewidth = 1) +
  geom_point(size = 2) +
  facet_wrap(~crop, scales = "free_y") +
  scale_colour_manual(values = island_colours) +
  scale_x_continuous(breaks = seq(2015, 2024, 3)) +
  labs(title = "Mean yield by island group (shaded: El Niño years)",
       x = "Year", y = "Mean yield (t/ha)", colour = "Island group")
ggsave(file.path(out_dir, "line_yield_trend.png"), line, width = width_in, height = height_in, dpi = dpi, bg = "white")

# Heatmap: correlation matrix drawn with geom_tile
corr_cols <- c("rain_annual_mm", "rain_wet_mm", "tmean_c", "et0_annual_mm", "radiation_mj", "rh_pct",
               "soil_moisture", "soil_ph", "soil_clay_pct", "soil_soc_gkg", "soil_cec", "palay_yield", "corn_yield")
corr <- cor(province_year[, corr_cols], use = "pairwise.complete.obs")
dimnames(corr) <- list(labels[corr_cols], labels[corr_cols])
corr_long <- as.data.frame(as.table(corr))
names(corr_long) <- c("x", "y", "r")
corr_long$y <- factor(corr_long$y, levels = rev(labels[corr_cols]))
heat <- ggplot(corr_long, aes(x, y, fill = r)) +
  geom_tile(colour = "white") +
  geom_text(aes(label = sprintf("%.2f", r)), size = 2.6) +
  scale_fill_distiller(palette = "BrBG", direction = 1, limits = c(-1, 1), name = "Pearson r") +
  labs(title = "Correlation of weather, soil and yield (province-years, n = 160)", x = NULL, y = NULL) +
  theme(axis.text.x = element_text(angle = 45, hjust = 1), panel.grid = element_blank())
ggsave(file.path(out_dir, "heatmap_correlation.png"), heat, width = width_in, height = height_in, dpi = dpi, bg = "white")

# Cluster map: pheatmap with Ward linkage on the z-scored profile
mat <- as.matrix(profile_z[, -1])
rownames(mat) <- profile_z$province
colnames(mat) <- labels[colnames(mat)]
breaks <- seq(-2.5, 2.5, length.out = 101)
png(file.path(out_dir, "clustermap_provinces.png"), width = width_in, height = height_in, units = "in", res = dpi)
pheatmap(mat, clustering_method = "ward.D2", clustering_distance_rows = "euclidean",
         clustering_distance_cols = "euclidean", breaks = breaks,
         color = colorRampPalette(RColorBrewer::brewer.pal(11, "BrBG"))(100),
         main = "Provinces clustered by standardized climate, soil and yield (Ward)",
         border_color = "white", angle_col = 45)
dev.off()

cat("wrote 4 charts to", out_dir, "\n")
