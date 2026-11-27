"""PlantVillage 38-Class Crop Disease Knowledge Base.

Contains detailed agricultural profiles, symptoms, causes, treatments,
prevention strategies, severity levels, and affected parts for all 38 PlantVillage
crop-disease combinations.
"""

from typing import Dict, Any

DISEASE_INFO: Dict[str, Dict[str, Any]] = {
    # -------------------------------------------------------------------------
    # Apple
    # -------------------------------------------------------------------------
    "Apple___Apple_scab": {
        "crop": "Apple",
        "disease": "Apple Scab",
        "is_healthy": False,
        "description": "Apple scab is a severe disease caused by the ascomycete fungus Venturia inaequalis. It produces dull olive-green to black velvety spots on leaves and fruit, causing premature leaf drop and unmarketable fruit.",
        "symptoms": [
            "Olive-green to velvety dark brown circular lesions on upper leaf surfaces",
            "Cracked, corky, or scabby lesions on fruit surface",
            "Chlorosis and premature defoliation in severe infections",
            "Distorted or stunted young apple leaves and twigs",
        ],
        "causes": "Venturia inaequalis fungus overwintering on fallen infected leaves; favored by cool, wet springtime conditions with prolonged leaf wetness.",
        "treatment": [
            "Apply protective fungicides (e.g., captan, mancozeb) at bud break and green tip stages",
            "Use systemic fungicides like myclobutanil or kresoxim-methyl during active infection periods",
            "Rake and destroy fallen leaves in autumn or spray 5% urea to accelerate leaf decomposition",
            "Prune canopy vigorously to increase air circulation and reduce leaf drying time",
        ],
        "prevention": [
            "Plant resistant apple cultivars such as Enterprise, Freedom, GoldRush, or Liberty",
            "Avoid overhead sprinkler irrigation to keep leaves dry",
            "Maintain wide tree spacing for maximum solar exposure and airflow",
        ],
        "severity": "High",
        "affected_parts": ["Leaves", "Fruit", "Twigs"],
    },
    "Apple___Black_rot": {
        "crop": "Apple",
        "disease": "Black Rot",
        "is_healthy": False,
        "description": "Black rot is caused by the fungus Diplodia seriata (Botryosphaeria obtusa). It causes frogeye leaf spots, cankers on branches and trunk, and firm, decaying rot on maturing fruit.",
        "symptoms": [
            "Small purple flecks that enlarge into 'frogeye' circular leaf spots with dark margins and tan centers",
            "Brown rotting spots on fruit typically starting at the calyx end, progressing to concentric dark rings",
            "Mummified shriveled black fruit clinging to branches",
            "Sunken, reddish-brown bark cankers on limbs and trunks",
        ],
        "causes": "Diplodia seriata fungal spores spread by wind and splashing rain from mummified apples, dead twigs, and trunk cankers.",
        "treatment": [
            "Prune out dead wood, cankered twigs, and mummified fruit during winter dormancy",
            "Apply fungicides containing captan, thiophanate-methyl, or sulfur at petal fall and cover sprays",
            "Disinfect pruning tools with 70% isopropyl alcohol or 10% bleach solution between cuts",
        ],
        "prevention": [
            "Manage insect pests and prevent mechanical injury to bark and fruit",
            "Maintain tree vigor through balanced soil nutrition without excessive nitrogen",
            "Promptly dispose of pruned limbs outside the orchard perimeter",
        ],
        "severity": "High",
        "affected_parts": ["Leaves", "Fruit", "Bark", "Branches"],
    },
    "Apple___Cedar_apple_rust": {
        "crop": "Apple",
        "disease": "Cedar Apple Rust",
        "is_healthy": False,
        "description": "Cedar apple rust is caused by the heteroecious fungus Gymnosporangium juniperi-virginianae. It requires two host plants—apple and eastern red cedar or juniper—to complete its biennial life cycle.",
        "symptoms": [
            "Bright yellow-orange spots on the upper leaf surfaces that enlarge and develop black dots (pycnia)",
            "Spotted orange lesions on fruit near the calyx end",
            "Tube-like fungal structures (aecia) protruding from the underside of leaves and fruit",
            "Premature leaf drop causing tree stress and fruit size reduction",
        ],
        "causes": "Gymnosporangium juniperi-virginianae spores blown by wind from gelatinous cedar galls during warm spring rains.",
        "treatment": [
            "Apply preventative sterol inhibitor (myclobutanil) or strobilurin fungicides starting at pink bud stage",
            "Spray copper or sulfur compounds as organic options early in the growing season",
            "Eradicate eastern red cedar trees within 1 to 2 miles of the orchard where feasible",
        ],
        "prevention": [
            "Select rust-resistant apple cultivars like Redfree, Liberty, Freedom, or Williams Pride",
            "Remove galls from ornamental junipers on nearby landscape premises before spring rains",
            "Monitor regional weather alerts for humid infection periods",
        ],
        "severity": "Medium",
        "affected_parts": ["Leaves", "Fruit", "Twigs"],
    },
    "Apple___healthy": {
        "crop": "Apple",
        "disease": "Healthy",
        "is_healthy": True,
        "description": "The apple foliage is robust, deep green, and free from pathogenic lesions, chlorosis, or necrotic tissue.",
        "symptoms": [],
        "causes": "",
        "treatment": [],
        "prevention": [],
        "severity": "None",
        "affected_parts": [],
    },

    # -------------------------------------------------------------------------
    # Blueberry
    # -------------------------------------------------------------------------
    "Blueberry___healthy": {
        "crop": "Blueberry",
        "disease": "Healthy",
        "is_healthy": True,
        "description": "The blueberry plant exhibits healthy growth with vibrant, uniform leaves and no symptoms of fungal or bacterial infection.",
        "symptoms": [],
        "causes": "",
        "treatment": [],
        "prevention": [],
        "severity": "None",
        "affected_parts": [],
    },

    # -------------------------------------------------------------------------
    # Cherry
    # -------------------------------------------------------------------------
    "Cherry_(including_sour)___Powdery_mildew": {
        "crop": "Cherry",
        "disease": "Powdery Mildew",
        "is_healthy": False,
        "description": "Powdery mildew of sweet and sour cherry is caused by Podosphaera clandestina. It appears as white, powdery fungal patches on leaves and developing fruit, causing distortion and unmarketable yields.",
        "symptoms": [
            "White circular powdery fungal patches on young terminal leaves and green stems",
            "Upward curling, distortion, and crinkling of leaf margins",
            "Dull, deformed cherry fruit covered in powdery white spore mycelium",
            "Reduced tree vigor and stunted shoot elongation",
        ],
        "causes": "Podosphaera clandestina fungal chasmothecia overwintering in bark crevices, releasing ascospores during warm, humid spring weather.",
        "treatment": [
            "Apply sulfur-based or potassium bicarbonate fungicides at petal fall and shuck-fall stages",
            "Use DMIs (myclobutanil, fenbuconazole) or quinone outside inhibitors (strobilurins) in rotation",
            "Apply horticultural oils (neem or mineral oil) to suppress early mycelial colonies",
        ],
        "prevention": [
            "Prune inner canopy vigorously to improve airflow and direct sunlight penetration",
            "Avoid over-fertilization with nitrogen, which triggers highly susceptible lush growth",
            "Plant less susceptible cultivars and implement drip irrigation instead of overhead sprinklers",
        ],
        "severity": "Medium",
        "affected_parts": ["Leaves", "Shoots", "Fruit"],
    },
    "Cherry_(including_sour)___healthy": {
        "crop": "Cherry",
        "disease": "Healthy",
        "is_healthy": True,
        "description": "Cherry foliage is fully formed, glossy green, and free of mildew spots, shotholes, or blights.",
        "symptoms": [],
        "causes": "",
        "treatment": [],
        "prevention": [],
        "severity": "None",
        "affected_parts": [],
    },

    # -------------------------------------------------------------------------
    # Corn (Maize)
    # -------------------------------------------------------------------------
    "Corn_(maize)___Cercospora_leaf_spot Gray_leaf_spot": {
        "crop": "Corn (Maize)",
        "disease": "Cercospora Leaf Spot (Gray Leaf Spot)",
        "is_healthy": False,
        "description": "Gray leaf spot is a devastating foliar disease of maize caused by Cercospora zeae-maydis. It creates distinct rectangular tan-to-gray necrotic lesions bounded by leaf veins.",
        "symptoms": [
            "Small, oval water-soaked lesions that elongate into sharp, rectangular tan-to-gray spots restricted by leaf veins",
            "Coalescing lesions that blight entire leaves and reduce photosynthetic capacity",
            "Premature plant senescence and lodging due to stalk cannibalization",
            "Poor ear fill and severely reduced grain yield",
        ],
        "causes": "Cercospora zeae-maydis fungus surviving in crop residue; spores disperse via wind and splashing rain during prolonged hot, humid weather (RH > 90%).",
        "treatment": [
            "Apply triazole or strobilurin-based foliar fungicides at VT-R1 (tasseling to silking) when threshold is reached",
            "Rotate crops with non-host species (soybeans, sunflowers) for 1-2 seasons",
            "Perform deep tillage to bury infected corn residue where conservation guidelines permit",
        ],
        "prevention": [
            "Plant corn hybrids with high genetic tolerance or resistance to Cercospora zeae-maydis",
            "Avoid continuous corn cropping in minimum-till or no-till fields",
            "Maintain optimal plant density to minimize within-canopy humidity",
        ],
        "severity": "High",
        "affected_parts": ["Leaves", "Sheaths", "Stalks"],
    },
    "Corn_(maize)___Common_rust_": {
        "crop": "Corn (Maize)",
        "disease": "Common Rust",
        "is_healthy": False,
        "description": "Common rust is caused by the fungus Puccinia sorghi. It produces brick-red to brownish pustules on both upper and lower leaf surfaces, causing chlorosis and reduced photosynthesis.",
        "symptoms": [
            "Oval to elongate cinnamon-brown or brick-red powdery pustules (uredinia) scattered across upper and lower leaf surfaces",
            "Pustules rupture epidermal tissue, releasing powdery spores",
            "Yellowing, chlorosis, and premature senescence of heavily rusted leaves",
            "Pustules turning dark brown to black (telia) as corn approaches maturity",
        ],
        "causes": "Puccinia sorghi fungal spores carried over long distances on wind currents from subtropical regions during cool, humid weather (16-25°C).",
        "treatment": [
            "Apply foliar fungicides (strobilurins, triazoles, or SDHIs) if pustules cover > 5% of leaf area before silking",
            "Ensure timely fungicide application if weather is cool and moist during early reproductive stages",
        ],
        "prevention": [
            "Utilize corn hybrids with Rp single-gene or multi-gene resistance to common rust",
            "Plant early in the season to minimize exposure to late-season spore showers",
            "Monitor regional rust spore tracking networks and field scouting reports",
        ],
        "severity": "Medium",
        "affected_parts": ["Leaves", "Husks", "Sheaths"],
    },
    "Corn_(maize)___Northern_Leaf_Blight": {
        "crop": "Corn (Maize)",
        "disease": "Northern Leaf Blight",
        "is_healthy": False,
        "description": "Northern Corn Leaf Blight (NCLB) is caused by the fungus Exserohilum turcicum (Setosphaeria turcica). It is characterized by large, cigar-shaped grayish-green to tan lesions that can quickly devastate corn foliage.",
        "symptoms": [
            "Long, elliptical, cigar-shaped lesions (2.5 to 15 cm in length) with grayish-green to tan coloration",
            "Dark sporulation within lesions during damp, humid periods",
            "Extensive blighting of the ear leaf and leaves above the ear, leading to significant yield loss",
            "Stalk rot and premature plant lodging under heavy disease pressure",
        ],
        "causes": "Exserohilum turcicum fungus overwintering on corn residue; favored by moderate temperatures (18-27°C) and heavy dew or persistent rainfall.",
        "treatment": [
            "Apply labeled fungicides (pyraclostrobin, azoxystrobin, propiconazole) between V10 and silking",
            "Implement two-year crop rotation with non-grass crops to reduce residue inoculum levels",
            "Shred and incorporate crop residue into the soil to hasten microbial decomposition",
        ],
        "prevention": [
            "Select hybrids possessing Ht resistance genes (Ht1, Ht2, Ht3, or HtN) or strong multigenic tolerance",
            "Manage field drainage to avoid standing water and excessively long leaf-wetness intervals",
            "Scout lower leaves prior to tasseling to gauge economic threshold for fungicide sprays",
        ],
        "severity": "High",
        "affected_parts": ["Leaves", "Husks"],
    },
    "Corn_(maize)___healthy": {
        "crop": "Corn (Maize)",
        "disease": "Healthy",
        "is_healthy": True,
        "description": "The corn leaves are erect, deep green, undamaged, and free of fungal rust pustules, blights, or lesions.",
        "symptoms": [],
        "causes": "",
        "treatment": [],
        "prevention": [],
        "severity": "None",
        "affected_parts": [],
    },

    # -------------------------------------------------------------------------
    # Grape
    # -------------------------------------------------------------------------
    "Grape___Black_rot": {
        "crop": "Grape",
        "disease": "Black Rot",
        "is_healthy": False,
        "description": "Grape black rot is caused by the fungus Guignardia bidwellii. It attacks all green parts of the vine, turning berries into hard, shriveled black mummies covered in tiny pycnidia fruiting bodies.",
        "symptoms": [
            "Small circular reddish-brown leaf spots with distinct dark margins and tiny black specks (pycnidia)",
            "Soft, sunken circular brown spots on immature green berries that rapidly consume the fruit",
            "Shriveled, wrinkled black mummified berries that persist on the cluster stem",
            "Black elliptical cankers on young canes, tendrils, and petioles",
        ],
        "causes": "Guignardia bidwellii fungus overwintering in mummified berries on the vine or ground; activated by warm spring rains (21-27°C).",
        "treatment": [
            "Apply protective fungicides (mancozeb, captan, or ziram) starting at 1-3 inch shoot growth",
            "Use DMIs (myclobutanil, tebuconazole) from pre-bloom through 4-5 weeks post-bloom",
            "Hand-remove and destroy all mummified grape clusters during winter pruning",
        ],
        "prevention": [
            "Open the vine canopy through shoot thinning and leaf removal to promote rapid drying",
            "Keep the vineyard floor clean of fallen mummies through regular cultivation or mulch management",
            "Plant resistant grape varieties where available",
        ],
        "severity": "High",
        "affected_parts": ["Fruit", "Leaves", "Shoots", "Tendrils"],
    },
    "Grape___Esca_(Black_Measles)": {
        "crop": "Grape",
        "disease": "Esca (Black Measles)",
        "is_healthy": False,
        "description": "Esca, also known as Black Measles, is a complex vascular wood disease caused by fungal pathotrophs including Phaeomoniella chlamydospora, Phaeoacremonium minimum, and Fomitiporia mediterranea.",
        "symptoms": [
            "'Tiger-stripe' leaf pattern characterized by interveinal chlorosis and necrosis bounded by narrow green bands",
            "Dark purple or brownish specks ('measles') distributed across berry skins",
            "Cracking and drying of grape berries with unpalatable flavor",
            "Sudden vine apoplexy (wilting and collapse of leaves and clusters in midsummer)",
            "Internal dark wood streaking and spongy white heart rot in vine trunks",
        ],
        "causes": "Wood-colonizing fungi entering through pruning wounds; toxins translocate through xylem to leaves and clusters.",
        "treatment": [
            "Paint fresh pruning wounds with wound sealants or paste containing tebuconazole or Trichoderma biocontrols",
            "Prune late in the dormant season when wound healing is rapid and spore flight is minimized",
            "Perform trunk renewal or surgical excision of rotten internal wood tissue",
        ],
        "prevention": [
            "Avoid excessive or severe mechanical pruning wounds during wet weather",
            "Use certified pathogen-free nursery stock",
            "Promptly remove and burn dead vines and trunk wood from the vineyard",
        ],
        "severity": "High",
        "affected_parts": ["Leaves", "Fruit", "Trunk", "Canes"],
    },
    "Grape___Leaf_blight_(Isariopsis_Leaf_Spot)": {
        "crop": "Grape",
        "disease": "Leaf Blight (Isariopsis Leaf Spot)",
        "is_healthy": False,
        "description": "Grape leaf blight is caused by the fungus Phaeoisariopsis clavispora (Isariopsis clavispora). It causes irregular brown necrotic lesions on leaves, leading to premature defoliation and compromised grape sugar accumulation.",
        "symptoms": [
            "Irregular, angular reddish-brown to dark brown leaf spots with distinct margins",
            "Yellow halos surrounding older necrotic lesions",
            "Grayish-black moldy growth on the underside of infected leaf spots in damp conditions",
            "Early senescence and defoliation of lower canopy leaves",
        ],
        "causes": "Phaeoisariopsis clavispora fungal spores spreading via wind and water splashing under high humidity and warm temperatures.",
        "treatment": [
            "Apply broad-spectrum fungicides such as mancozeb, copper oxychloride, or carbendazim",
            "Apply post-harvest defensive sprays to prevent late-season defoliation",
            "Clear and incinerate fallen autumn vine foliage",
        ],
        "prevention": [
            "Improve vineyard canopy ventilation with shoot positioning and suckering",
            "Maintain balanced potassium and nitrogen soil nutrition to bolster foliage vigor",
            "Ensure proper vine row spacing aligned with prevailing wind directions",
        ],
        "severity": "Medium",
        "affected_parts": ["Leaves", "Petioles"],
    },
    "Grape___healthy": {
        "crop": "Grape",
        "disease": "Healthy",
        "is_healthy": True,
        "description": "The grapevine foliage is lush green, free from spots, leaf-roll, chlorosis, and berry cluster decay.",
        "symptoms": [],
        "causes": "",
        "treatment": [],
        "prevention": [],
        "severity": "None",
        "affected_parts": [],
    },

    # -------------------------------------------------------------------------
    # Orange
    # -------------------------------------------------------------------------
    "Orange___Haunglongbing_(Citrus_greening)": {
        "crop": "Orange",
        "disease": "Huanglongbing (Citrus Greening)",
        "is_healthy": False,
        "description": "Huanglongbing (HLB), or Citrus Greening, is one of the most destructive citrus diseases in the world. It is caused by the phloem-limited bacterium Candidatus Liberibacter asiaticus, transmitted by the Asian citrus psyllid.",
        "symptoms": [
            "Asymmetric blotchy mottling on leaves that crosses leaf veins, distinct from nutrient deficiencies",
            "Yellowed shoots that contrast sharply against the rest of the green canopy",
            "Small, lopsided, misshapen fruit that remains green at the stylar end and tastes bitter/sour",
            "Premature fruit drop and aborted seeds inside cut oranges",
            "Severe root dieback, progressive canopy decline, and eventual tree mortality",
        ],
        "causes": "Candidatus Liberibacter asiaticus bacteria vectored by the Asian citrus psyllid (Diaphorina citri) and propagated by infected budwood.",
        "treatment": [
            "Currently no cure exists; infected trees should be removed and destroyed to protect neighboring groves",
            "Aggressive control of the Asian citrus psyllid vector using systemic insecticides (imidacloprid, thiamethoxam)",
            "Nutritional therapy sprays (foliar macro/micronutrients) to prolong tree productivity temporarily",
        ],
        "prevention": [
            "Plant only certified disease-free citrus trees produced in insect-proof screenhouses",
            "Release biological control agents such as the parasitoid wasp Tamarixia radiata",
            "Quarantine and inspect citrus transport between regions strictly",
        ],
        "severity": "High",
        "affected_parts": ["Leaves", "Fruit", "Roots", "Vascular System"],
    },

    # -------------------------------------------------------------------------
    # Peach
    # -------------------------------------------------------------------------
    "Peach___Bacterial_spot": {
        "crop": "Peach",
        "disease": "Bacterial Spot",
        "is_healthy": False,
        "description": "Peach bacterial spot is caused by the bacterium Xanthomonas arboricola pv. pruni. It attacks foliage, twigs, and fruit, causing severe leaf shotholing, defoliation, and cracked, unmarketable stone fruits.",
        "symptoms": [
            "Small, water-soaked polygonal angular spots on leaves that turn purple-brown and drop out, creating a 'shothole' appearance",
            "Tip dieback and dark sunken cankers on young green twigs",
            "Pitted, sunken, cracked brown lesions on peach fruit often exuding gummy exudate",
            "Extensive leaf yellowing and premature defoliation weakening the tree",
        ],
        "causes": "Xanthomonas arboricola pv. pruni bacterium overwintering in twig cankers and terminal buds; spread by wind-driven rain in warm, humid climates.",
        "treatment": [
            "Apply dormant and bloom copper bactericides, followed by oxytetracycline sprays post-bloom",
            "Apply foliar zinc sulfate sprays during late autumn dormancy to induce rapid leaf drop and canker suppression",
            "Avoid overhead irrigation and excessive nitrogen fertilizers that promote tender vegetative shoots",
        ],
        "prevention": [
            "Plant resistant peach cultivars (e.g., Candor, Dixired, Sentinel, Clayton)",
            "Establish windbreaks to minimize sandblasting wind injuries that facilitate bacterial entry",
            "Prune trees properly to facilitate air drying within the canopy",
        ],
        "severity": "High",
        "affected_parts": ["Leaves", "Fruit", "Twigs"],
    },
    "Peach___healthy": {
        "crop": "Peach",
        "disease": "Healthy",
        "is_healthy": True,
        "description": "Peach leaves are smooth, vibrant green, elongated, and show no shotholing, lesions, or gumming.",
        "symptoms": [],
        "causes": "",
        "treatment": [],
        "prevention": [],
        "severity": "None",
        "affected_parts": [],
    },

    # -------------------------------------------------------------------------
    # Pepper (Bell)
    # -------------------------------------------------------------------------
    "Pepper,_bell___Bacterial_spot": {
        "crop": "Pepper, Bell",
        "disease": "Bacterial Spot",
        "is_healthy": False,
        "description": "Bacterial spot of bell pepper is caused by Xanthomonas campestris pv. vesicatoria (and related Xanthomonas species). It produces necrotic foliar lesions, severe leaf drop, and blister-like blemishes on fruit.",
        "symptoms": [
            "Small, water-soaked, circular-to-irregular lesions that become necrotic and dark brown with yellow halos",
            "Shedding of blossom and foliage leading to sunscald on unprotected fruit",
            "Rough, raised, blister-like or wart-like spots on green and ripe pepper fruits",
            "Downward cupping and curling of heavily spotted leaves",
        ],
        "causes": "Xanthomonas bacteria seed-borne or surviving on crop residues; dispersed by splashing rain, dew, overhead sprinklers, and mechanical equipment.",
        "treatment": [
            "Apply fixed copper sprays combined with mancozeb to overcome copper-tolerant bacterial strains",
            "Apply plant activators such as acibenzolar-S-methyl (Actigard) or bacteriophage products",
            "Remove and destroy infected plant debris at the conclusion of the growing season",
        ],
        "prevention": [
            "Use certified pathogen-free, hot-water treated pepper seeds",
            "Select resistant bell pepper cultivars with multi-race Xanthomonas resistance (e.g., races 1-10)",
            "Employ drip irrigation and avoid handling wet pepper foliage in field operations",
        ],
        "severity": "High",
        "affected_parts": ["Leaves", "Fruit", "Stems", "Flowers"],
    },
    "Pepper,_bell___healthy": {
        "crop": "Pepper, Bell",
        "disease": "Healthy",
        "is_healthy": True,
        "description": "Bell pepper leaves are uniform deep green, turgid, and completely free from spots, blisters, or chlorotic margins.",
        "symptoms": [],
        "causes": "",
        "treatment": [],
        "prevention": [],
        "severity": "None",
        "affected_parts": [],
    },

    # -------------------------------------------------------------------------
    # Potato
    # -------------------------------------------------------------------------
    "Potato___Early_blight": {
        "crop": "Potato",
        "disease": "Early Blight",
        "is_healthy": False,
        "description": "Potato early blight is caused by the fungal pathogen Alternaria solani. It creates characteristic 'target board' concentric ring lesions on mature foliage and dry, leathery rots on tubers.",
        "symptoms": [
            "Dark brown to black necrotic spots with concentric rings resembling a target or bullseye on older leaves",
            "Yellow chlorotic halos surrounding lesions",
            "Leaf tissue drying up, curling, and dropping prematurely from bottom to top",
            "Sunken, dark, dry, corky lesions on potato tubers beneath the skin",
        ],
        "causes": "Alternaria solani fungal spores overwintering in soil debris and infected tubers; thrives during alternating wet and dry periods with stressed plants.",
        "treatment": [
            "Apply preventative fungicides (chlorothalonil, mancozeb) starting before row closure",
            "Use translaminar fungicides like azoxystrobin, boscalid, or difenoconazole in rotation",
            "Ensure proper irrigation and nitrogen nutrition to avoid premature plant stress and senescent vulnerability",
        ],
        "prevention": [
            "Rotate potato crops with non-solanaceous crops on a 3-4 year rotation schedule",
            "Plant certified disease-free seed tubers",
            "Destroy crop residues after harvest and avoid excessive overhead sprinkler wetting",
        ],
        "severity": "Medium",
        "affected_parts": ["Leaves", "Stems", "Tubers"],
    },
    "Potato___Late_blight": {
        "crop": "Potato",
        "disease": "Late Blight",
        "is_healthy": False,
        "description": "Late blight is caused by the destructive oomycete pathogen Phytophthora infestans (the historical agent of the Irish Potato Famine). It spreads with devastating rapidity under cool, wet conditions, destroying foliage and tubers.",
        "symptoms": [
            "Large, irregular, water-soaked dark green-to-black lesions on leaves and stems",
            "Delicate white fungal-like mildew sporulation on the underside of leaves during humid weather",
            "Rapid collapse, blackening, and rotting of entire foliage accompanied by a foul odor",
            "Dry, granular, reddish-brown rot spreading from tuber surface into flesh",
        ],
        "causes": "Phytophthora infestans oomycete surviving in cull piles or volunteer potatoes; sporangia carried for miles by cool, moist winds (10-20°C, RH > 90%).",
        "treatment": [
            "Apply preventative protectants (chlorothalonil, fluazinam, copper) on high-risk forecast days",
            "Apply systemic oomycide chemistries (mandipropamid, cyazofamid, oxathiapiprolin, metalaxyl-M)",
            "Destroy and bury all infected foliage and cull piles immediately to halt regional epidemic spread",
        ],
        "prevention": [
            "Plant certified late-blight-free seed potatoes",
            "Utilize decision-support forecasting systems (e.g., BlightCast, LateBlight DSS)",
            "Kill vines chemically or mechanically 2-3 weeks before harvest to prevent tuber contamination",
        ],
        "severity": "High",
        "affected_parts": ["Leaves", "Stems", "Tubers", "Petioles"],
    },
    "Potato___healthy": {
        "crop": "Potato",
        "disease": "Healthy",
        "is_healthy": True,
        "description": "The potato vine possesses vibrant green leaves with no lesions, wilting, blight, or powdery mildew.",
        "symptoms": [],
        "causes": "",
        "treatment": [],
        "prevention": [],
        "severity": "None",
        "affected_parts": [],
    },

    # -------------------------------------------------------------------------
    # Raspberry
    # -------------------------------------------------------------------------
    "Raspberry___healthy": {
        "crop": "Raspberry",
        "disease": "Healthy",
        "is_healthy": True,
        "description": "The raspberry cane and leaves are green, robust, and free of rusts, anthracnose, or spur blight.",
        "symptoms": [],
        "causes": "",
        "treatment": [],
        "prevention": [],
        "severity": "None",
        "affected_parts": [],
    },

    # -------------------------------------------------------------------------
    # Soybean
    # -------------------------------------------------------------------------
    "Soybean___healthy": {
        "crop": "Soybean",
        "disease": "Healthy",
        "is_healthy": True,
        "description": "Soybean trifoliate foliage is clean, rich green, and shows no symptoms of rust, bacterial pustules, or leaf spot blights.",
        "symptoms": [],
        "causes": "",
        "treatment": [],
        "prevention": [],
        "severity": "None",
        "affected_parts": [],
    },

    # -------------------------------------------------------------------------
    # Squash
    # -------------------------------------------------------------------------
    "Squash___Powdery_mildew": {
        "crop": "Squash",
        "disease": "Powdery Mildew",
        "is_healthy": False,
        "description": "Powdery mildew of cucurbits is caused by Podosphaera xanthii (syn. Sphaerotheca fuliginea) and Golovinomyces cichoracearum. It covers cucurbit foliage with talcum-powder-like fungal growth, leading to premature leaf scorch and sunscalded fruit.",
        "symptoms": [
            "White talcum-powder-like spots on upper and lower leaf surfaces, petioles, and main stems",
            "Spots expand and coalesce into a continuous white powdery coating",
            "Infected leaves turn yellow, then brown, brittle, and desiccated",
            "Premature vine collapse leading to unshaded sunscalded squash fruit with poor sugar content",
        ],
        "causes": "Podosphaera xanthii fungal spores carried on air currents; thrives in dense shade, moderate temperatures (20-27°C), and high relative humidity without free water.",
        "treatment": [
            "Apply potassium bicarbonate, horticultural oils, or sulfur (where sulfur sensitivity is not an issue)",
            "Rotate synthetic fungicides such as DMI (metconazole), SDHI (boscalid), and quinoxyfen to prevent resistance",
            "Apply biologicals containing Bacillus amyloliquefaciens or Reynoutria sachalinensis extract",
        ],
        "prevention": [
            "Select powdery-mildew-resistant (PMR) squash hybrids",
            "Space plants widely to facilitate maximum sunlight penetration and airflow",
            "Remove weeds and clean plant residue after final harvest",
        ],
        "severity": "Medium",
        "affected_parts": ["Leaves", "Petioles", "Stems"],
    },

    # -------------------------------------------------------------------------
    # Strawberry
    # -------------------------------------------------------------------------
    "Strawberry___Leaf_scorch": {
        "crop": "Strawberry",
        "disease": "Leaf Scorch",
        "is_healthy": False,
        "description": "Strawberry leaf scorch is caused by the ascomycete fungus Diplocarpon earlianum. It produces numerous purplish spots on leaves that coalesce, giving the foliage a scorched, burned appearance.",
        "symptoms": [
            "Numerous irregular dark purple to reddish-brown flecks on upper leaf surfaces without defined white centers",
            "Lesions coalesce, causing leaf tissue between spots to turn brown, dry, and curl upward",
            "Foliage takes on a scorched, burnt-brown appearance across the strawberry bed",
            "Lesions also appear on calyxes (sepals), turning fruit caps brown and unmarketable",
        ],
        "causes": "Diplocarpon earlianum fungus overwintering on live green strawberry leaves or dead crowns; conidia dispersed by splashing rain and dew.",
        "treatment": [
            "Apply protective fungicides (captan, thiram, or thiophanate-methyl) early in spring during new leaf emergence",
            "Mow and renovate strawberry beds promptly after harvest, incorporating shredded old leaves",
            "Remove dead leaf debris and old mulch to reduce primary overwintering inoculum",
        ],
        "prevention": [
            "Plant resistant strawberry cultivars such as Allstar, Earliglow, or Honeoye",
            "Use drip irrigation rather than overhead sprinklers to minimize leaf wetness duration",
            "Maintain narrow bed widths and weed-free rows to ensure rapid foliage drying",
        ],
        "severity": "Medium",
        "affected_parts": ["Leaves", "Calyx (Fruit Cap)", "Petioles", "Runners"],
    },
    "Strawberry___healthy": {
        "crop": "Strawberry",
        "disease": "Healthy",
        "is_healthy": True,
        "description": "Strawberry foliage shows vigorous, trifoliate leaves with bright green coloring, healthy crowns, and clean blossom caps.",
        "symptoms": [],
        "causes": "",
        "treatment": [],
        "prevention": [],
        "severity": "None",
        "affected_parts": [],
    },

    # -------------------------------------------------------------------------
    # Tomato
    # -------------------------------------------------------------------------
    "Tomato___Bacterial_spot": {
        "crop": "Tomato",
        "disease": "Bacterial Spot",
        "is_healthy": False,
        "description": "Bacterial spot of tomato is caused by Xanthomonas species (X. euvesicatoria, X. vesicatoria, X. perforans, X. gardneri). It leads to small, dark, greasy leaf spots, defoliation, and rough, scabby fruit lesions.",
        "symptoms": [
            "Small, dark brown, water-soaked or greasy spots on leaves with distinct yellow halos",
            "Severe blight and defoliation leaving tomato fruits vulnerable to sunscald",
            "Black blister-like spots on green tomatoes that become scabby and slightly raised",
            "Blossom abortion resulting in drastic yield reductions",
        ],
        "causes": "Xanthomonas bacteria seed-borne or surviving in crop debris; disseminated rapidly by rain splashing, irrigation, and worker movement.",
        "treatment": [
            "Apply copper bactericide combined with mancozeb to counter copper-resistant bacterial isolates",
            "Spray bacteriophage biopesticides (e.g., AgriPhage) targeted specifically against Xanthomonas",
            "Apply acibenzolar-S-methyl (Actigard) to activate plant systemic acquired resistance",
        ],
        "prevention": [
            "Use certified pathogen-tested or hot-water treated seeds and disease-free transplants",
            "Implement a minimum 2-year crop rotation away from solanaceous plants",
            "Use drip irrigation and avoid entering tomato fields while vines are wet",
        ],
        "severity": "High",
        "affected_parts": ["Leaves", "Fruit", "Stems", "Blossoms"],
    },
    "Tomato___Early_blight": {
        "crop": "Tomato",
        "disease": "Early Blight",
        "is_healthy": False,
        "description": "Tomato early blight is caused by the fungal pathogen Alternaria linariae (formerly A. solani). It produces brown to black circular lesions with distinct concentric target rings on older foliage, stems, and fruit.",
        "symptoms": [
            "Circular brown lesions with concentric rings (target-like pattern) initiating on oldest bottom leaves",
            "Surrounding tissue chlorosis leading to progressive yellowing and leaf collapse upward",
            "Dark, sunken, leathery lesions at the stem end of green and ripe tomato fruits",
            "Collar rot and dark stem cankers on young seedling transplants",
        ],
        "causes": "Alternaria fungus persisting in soil debris and nightshade weeds; conidia spread by rain, wind, and mechanical contact under warm, humid conditions.",
        "treatment": [
            "Apply protective fungicides (chlorothalonil, mancozeb, copper) starting at transplanting or first cluster",
            "Use translaminar fungicides (difenoconazole, azoxystrobin, pyraclostrobin) during high disease pressure",
            "Prune lowest 12-18 inches of foliage once plant is established to prevent splash-borne soil inoculation",
        ],
        "prevention": [
            "Select tolerant or resistant tomato cultivars (e.g., Mountain Supreme, Defiant PHR, Plum Regal)",
            "Apply thick organic or plastic mulch around the plant base to create a splash barrier",
            "Rotate crops on a 3-year cycle with non-solanaceous vegetables",
        ],
        "severity": "Medium",
        "affected_parts": ["Leaves", "Stems", "Fruit"],
    },
    "Tomato___Late_blight": {
        "crop": "Tomato",
        "disease": "Late Blight",
        "is_healthy": False,
        "description": "Tomato late blight is an aggressive, destructive disease caused by the oomycete Phytophthora infestans. It rapidly blackens foliage, rots whole vines, and ruins tomato fruit with greasy brown blotches.",
        "symptoms": [
            "Large, irregularly shaped, water-soaked pale-to-dark green lesions that quickly turn dark brown or black",
            "White fungal-like fuzz (sporangiophores) appearing on leaf undersides in high humidity",
            "Dark brown, firm, greasy-looking surface rot extending deep into green and ripe tomato fruits",
            "Rapid collapse and browning of entire vines within days of initial symptom development",
        ],
        "causes": "Phytophthora infestans oomycete airborne sporangia carried long distances on moist wind currents; favored by temperatures of 15-22°C and relative humidity > 90%.",
        "treatment": [
            "Immediately apply protective or systemic oomycides (chlorothalonil, mandipropamid, cyazofamid, cymoxanil)",
            "Eradicate and bag severely infected plants in plastic before disposal to stop airborne spore release",
            "Avoid compost heaps for infected foliage; deeply bury or burn infected material",
        ],
        "prevention": [
            "Plant late-blight-resistant cultivars possessing Ph-2 and Ph-3 genes (e.g., Mountain Magic, Iron Lady)",
            "Subscribe to regional disease forecast alerts (e.g., USAblight) for preventive timing",
            "Ensure full sun exposure, wide plant spacing, and drip irrigation to minimize wet leaf duration",
        ],
        "severity": "High",
        "affected_parts": ["Leaves", "Stems", "Fruit", "Petioles"],
    },
    "Tomato___Leaf_Mold": {
        "crop": "Tomato",
        "disease": "Leaf Mold",
        "is_healthy": False,
        "description": "Tomato leaf mold is caused by the fungus Passalora fulva (formerly Cladosporium fulvum). It primarily affects foliage in greenhouse or high-tunnel environments with high relative humidity (>85%).",
        "symptoms": [
            "Pale green to yellowish spots on the upper leaf surface with indefinite margins",
            "Dense olive-green to brownish velvety fungal sporulation on the corresponding underside of leaves",
            "Leaves turn yellow, curl, wither, and die prematurely",
            "Blossoms and fruit stems occasionally develop dark leathery rot",
        ],
        "causes": "Passalora fulva fungal conidia surviving on seed coats or greenhouse structures; thrives under high humidity (>85%) and temperatures between 21°C and 24°C.",
        "treatment": [
            "Ventilate and heat greenhouses to lower relative humidity below 80%",
            "Apply protective fungicides (chlorothalonil, copper hydroxide, mancozeb) covering both leaf surfaces",
            "Apply biofungicides such as Trichoderma harzianum or Bacillus subtilis",
        ],
        "prevention": [
            "Grow leaf-mold resistant tomato hybrids (cultivars with Cf resistance genes)",
            "Circulate greenhouse air continuously with horizontal fans",
            "Avoid wetting tomato foliage when irrigating",
        ],
        "severity": "Medium",
        "affected_parts": ["Leaves", "Blossoms", "Fruit (rarely)"],
    },
    "Tomato___Septoria_leaf_spot": {
        "crop": "Tomato",
        "disease": "Septoria Leaf Spot",
        "is_healthy": False,
        "description": "Septoria leaf spot is caused by Septoria lycopersici. It is one of the most common and destructive foliar diseases of tomato, producing countless small circular spots that trigger rapid bottom-up defoliation.",
        "symptoms": [
            "Numerous small, circular lesions (1.5 to 3 mm) with dark brown margins and white or light gray centers",
            "Tiny black pimple-like fruiting bodies (pycnidia) visible inside the center of mature spots",
            "Rapid yellowing and drop of lower leaves, exposing tomato fruit to sunscald",
            "Unlike early blight, spots rarely display large concentric rings and rarely attack the fruit directly",
        ],
        "causes": "Septoria lycopersici fungus overwintering on solanaceous weed hosts and tomato crop debris; spores splashed by raindrops or sprinkler drops.",
        "treatment": [
            "Apply protectant fungicides (chlorothalonil, copper, mancozeb) at weekly intervals during wet weather",
            "Prune out infected lower leaves immediately upon appearance to slow upward progression",
            "Apply systemic fungicides (azoxystrobin, pyraclostrobin) if disease pressure accelerates",
        ],
        "prevention": [
            "Apply a 2-3 inch mulch layer to prevent fungal spores in soil from splashing onto lower leaves",
            "Maintain 3-year crop rotation away from solanaceous plants",
            "Stake, cage, and space plants generously to maximize drying breezes",
        ],
        "severity": "High",
        "affected_parts": ["Leaves", "Stems", "Calyx"],
    },
    "Tomato___Spider_mites Two-spotted_spider_mite": {
        "crop": "Tomato",
        "disease": "Two-Spotted Spider Mites",
        "is_healthy": False,
        "description": "Two-spotted spider mites (Tetranychus urticae) are arachnid pests that pierce plant cell walls and suck out sap, causing fine stippling, chlorosis, and fine silken webbing over leaves and stems.",
        "symptoms": [
            "Fine white to yellow stippling or specks appearing on the upper surface of leaves",
            "Fine silken webbing spun across the underside of leaves, growing tips, and fruit clusters",
            "Foliage takes on a bronze, dusty, bleached, or parched appearance and drops prematurely",
            "Minute yellow-orange or reddish mites visible under magnification on leaf undersides",
        ],
        "causes": "Tetranychus urticae mite infestations exploding in hot, dry, dusty weather (> 30°C) and aggravated by broad-spectrum insecticide sprays that kill beneficial predators.",
        "treatment": [
            "Spray with insecticidal soap, neem oil, or horticultural mineral oils targeting leaf undersides",
            "Apply selective miticides (bifenazate, abamectin, spiromesifen) in rotation to avoid resistance",
            "Release predatory mites (Phytoseiulus persimilis, Neoseiulus californicus) in greenhouses and gardens",
        ],
        "prevention": [
            "Overhead misting or washing dusty roadways to eliminate hot, dry, dusty microclimates",
            "Avoid broad-spectrum pyrethroid insecticides that destroy natural mite predators",
            "Remove alternate weed hosts (pigweed, nightshades) around greenhouse and field borders",
        ],
        "severity": "Medium",
        "affected_parts": ["Leaves", "Growing Tips", "Blossoms"],
    },
    "Tomato___Target_Spot": {
        "crop": "Tomato",
        "disease": "Target Spot",
        "is_healthy": False,
        "description": "Target spot is caused by the fungus Corynespora cassiicola. It affects all aerial portions of the tomato plant, causing necrotic target-like lesions on foliage and sunken concentric lesions on fruit.",
        "symptoms": [
            "Small water-soaked pinpoint spots on leaves that enlarge into circular brown lesions with faint concentric rings",
            "Prominent yellow halos surrounding older leaf spots",
            "Extensive foliar blighting and premature leaf drop in the center canopy",
            "Small, sunken, circular brown pits on green and ripe tomato fruit with concentric circles",
        ],
        "causes": "Corynespora cassiicola fungal spores spread by wind and rain; thrives under warm temperatures (20-30°C) with prolonged moisture and high humidity.",
        "treatment": [
            "Apply preventative fungicides (chlorothalonil, mancozeb, copper) early in the growing season",
            "Apply targeted fungicides (boscalid, fluopyram, cyprodinil) in rotation during peak periods",
            "Prune infected stems and suckers to open canopy airflow and accelerate moisture evaporation",
        ],
        "prevention": [
            "Avoid overhead irrigation and irrigate early in the morning if overhead is required",
            "Rotate with non-host crops (corn, cabbage) on a multi-year cycle",
            "Maintain balanced fertility without excessive nitrogen which produces thick, humid foliage",
        ],
        "severity": "Medium",
        "affected_parts": ["Leaves", "Stems", "Fruit", "Petioles"],
    },
    "Tomato___Tomato_Yellow_Leaf_Curl_Virus": {
        "crop": "Tomato",
        "disease": "Tomato Yellow Leaf Curl Virus (TYLCV)",
        "is_healthy": False,
        "description": "Tomato Yellow Leaf Curl Virus (TYLCV) is a begomovirus transmitted by the sweetpotato whitefly (Bemisia tabaci). It causes severe stunting, erect bushy growth, and cup-shaped chlorotic leaf margins.",
        "symptoms": [
            "Severe upward curling and cupping of leaflets into a boat-like shape",
            "Marked interveinal chlorosis and yellow margins on young expanding leaves",
            "Severe plant stunting, shortened internodes, and an erect, bushy appearance",
            "Heavy flower abscission and drastically reduced or absent fruit set; existing fruit remains small and pale",
        ],
        "causes": "Tomato Yellow Leaf Curl Virus vectored persistently by the whitefly Bemisia tabaci biotypes B and Q.",
        "treatment": [
            "No chemical cure exists for viral plant infections; rogue out and destroy infected plants immediately",
            "Control whitefly vectors using systemic insecticides (dinotefuran, imidacloprid, cyantraniliprole)",
            "Apply insecticidal soaps or horticultural oils to suppress nymph whitefly populations on leaf undersides",
        ],
        "prevention": [
            "Plant TYLCV-resistant tomato cultivars with Ty-1, Ty-2, or Ty-3 resistance genes",
            "Use UV-reflective silver plastic mulches to disorient incoming whiteflies",
            "Screen greenhouse and nursery vents with fine 50-mesh insect-excluding netting",
        ],
        "severity": "High",
        "affected_parts": ["Leaves", "Shoots", "Flowers", "Whole Plant"],
    },
    "Tomato___Tomato_mosaic_virus": {
        "crop": "Tomato",
        "disease": "Tomato Mosaic Virus (ToMV)",
        "is_healthy": False,
        "description": "Tomato mosaic virus (ToMV) is a highly stable tobamovirus. It causes mottled light and dark green mosaic patterns on leaves, distortion ('shoestringing'), and internal fruit browning.",
        "symptoms": [
            "Mottled alternating light and dark green mosaic patterns on foliage",
            "Leaf distortion, blistering, curling, and 'shoestring' narrowing of leaflets",
            "Stunted plant growth and reduced vigor",
            "Yellowish blotching and brown internal browning (internal necrosis) of tomato fruits",
        ],
        "causes": "Tomato mosaic virus transmitted mechanically through sap, handling, pruning tools, worker clothing, and contaminated seeds; extremely stable and persistent in soil and plant debris.",
        "treatment": [
            "No chemical viricides exist; immediately remove and incinerate all infected plants",
            "Disinfect all tools, stakes, and greenhouse surfaces with 20% nonfat dry milk solution or 10% trisodium phosphate (TSP)",
            "Wash hands thoroughly with soap and water after handling plants; prohibit tobacco use around tomato crops",
        ],
        "prevention": [
            "Plant certified ToMV-resistant tomato cultivars (labeled with 'T' or 'ToMV')",
            "Use heat-treated or certified pathogen-free seeds",
            "Steam-sterilize or solarize greenhouse soil and potting media prior to planting",
        ],
        "severity": "High",
        "affected_parts": ["Leaves", "Stems", "Fruit", "Whole Plant"],
    },
    "Tomato___healthy": {
        "crop": "Tomato",
        "disease": "Healthy",
        "is_healthy": True,
        "description": "The tomato foliage is dark green, turgid, and completely free of virus mottling, fungal leaf spots, blights, or mite webs.",
        "symptoms": [],
        "causes": "",
        "treatment": [],
        "prevention": [],
        "severity": "None",
        "affected_parts": [],
    },
}
