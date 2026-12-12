/**
 * Kufiri i tekstit të zmadhuar në Android: deri në 130%.
 *
 * Android 14+ e lejon tekstin deri në 200% ("Madhësia e shkronjave" + "Madhësia e ekranit"). Me aq,
 * butonat, skedat dhe kartat e app-it priten ose dalin jashtë ekranit. React Native e lexon shkallën
 * e shkronjave nga burimet e Application-it (DisplayMetricsHolder me applicationContext), ndaj
 * shkalla kufizohet aty, para se të nisë React Native dhe pas çdo ndryshimi të cilësimeve.
 * Konfigurimi tjetër (tema e errët, gjuha) mbetet ai i sistemit.
 */
const { withMainApplication } = require("expo/config-plugins");

const MAX = "1.3f";
const HELPER = `
  /** TROA: teksti i zmadhuar i sistemit kufizohet në 130% (plugins/withFontScaleCap.js). */
  @Suppress("DEPRECATION")
  private fun capFontScale() {
    val res = resources
    val cfg = res.configuration
    if (cfg.fontScale > ${MAX}) {
      val capped = Configuration(cfg)
      capped.fontScale = ${MAX}
      res.updateConfiguration(capped, res.displayMetrics)
    }
  }
`;

function addFontScaleCap(src) {
  if (src.includes("capFontScale()")) return src;
  if (!src.includes("import android.content.res.Configuration")) {
    src = src.replace("import android.app.Application", "import android.app.Application\nimport android.content.res.Configuration");
  }
  const onCreate = "override fun onCreate() {\n    super.onCreate()";
  const onConfig = "override fun onConfigurationChanged(newConfig: Configuration) {\n    super.onConfigurationChanged(newConfig)";
  if (!src.includes(onCreate) || !src.includes(onConfig)) {
    throw new Error("withFontScaleCap: MainApplication.kt ka ndryshuar; përditëso plugin-in.");
  }
  src = src.replace(onCreate, `${onCreate}\n    capFontScale()`);
  src = src.replace(onConfig, `${onConfig}\n    capFontScale()`);
  const end = src.lastIndexOf("}");
  return src.slice(0, end) + HELPER + src.slice(end);
}

module.exports = function withFontScaleCap(config) {
  return withMainApplication(config, (cfg) => {
    if (cfg.modResults.language !== "kt") throw new Error("withFontScaleCap: pritej MainApplication.kt");
    cfg.modResults.contents = addFontScaleCap(cfg.modResults.contents);
    return cfg;
  });
};
module.exports.addFontScaleCap = addFontScaleCap;
