import json, glob, sys, os
SRC = sys.argv[1]
OUT = "lib"
svc = []
policies = None
for f in sorted(glob.glob(os.path.join(SRC, "*", "*.json"))):
    d = json.load(open(f, encoding="utf-8"))
    sid = f"svc_{d['service_id']:02d}"
    desc = d.get("one_line_description", "")
    if desc.lower().startswith("not found"): desc = ""
    note = d.get("service_specific_notes", "")
    if note.lower().startswith("none found"): note = ""
    steps = []
    for s in d.get("booking_steps_public", []):
        if s.get("verification_status") == "verified":
            steps.append({"stage": s["stage"], "action": s["customer_action"], "asks": [x for x in s.get("information_requested", []) if not str(x).lower().startswith("unverified")]})
    svc.append({"id": sid, "category": d["category"], "name": d["sub_service"], "description": desc,
                "url": d["public_url"], "covers": d.get("covers_problems", []), "note": note, "verified_steps": steps})
    if policies is None and d.get("help_centre_policies"):
        policies = {k: v["summary"] for k, v in d["help_centre_policies"].items() if v.get("verified")}
svc.sort(key=lambda x: x["id"])
json.dump({"generated_from": "urban_company_services_json (public, logged-out pages; no prices or offers)", "services": svc, "policies": policies}, open(f"{OUT}/ucServices.json", "w", encoding="utf-8"), indent=1, ensure_ascii=False)

T = lambda id, name, symptoms, owner, owner_note, safety, exp, prep, services, nxt=None: dict(
    id=id, name=name, symptoms=symptoms, default_owner=owner, owner_note=owner_note, safety=safety,
    expectations=exp, prep=prep, services=services, next_needs=nxt or [])
LL = "Typically the landlord's if it is a fixture or wear and tear; damage you caused is usually yours. Check your agreement."
tax = [
 T("ac_not_cooling","AC not cooling",["ac not cooling","ac running but warm","ac not working"],"landlord","If the AC came with the flat, servicing is often shared; check your agreement.","none",
   ["The technician should check the unit and explain the cause before work","UC's public page mentions a warranty on AC services"],["Check that the filters are not blocked","Check the outdoor unit is running","Clear space around the indoor unit","Note the AC type (split or window)"],["svc_01"],
   [{"item":"AC servicing before summer","why":"Units unused for months often need a service first"}]),
 T("washing_machine_issue","Washing machine error or stopped",["washing machine error","machine stopped mid cycle","not draining"],"landlord","Appliances provided with the flat are often the landlord's responsibility; your own appliance is yours. Check your agreement.","caution",
   ["A check-up should find the cause before any repair is agreed"],["Note the error code","Check power and the drain hose","Do not open panels yourself"],["svc_02"]),
 T("water_purifier_issue","Water purifier not working or needs service",["ro not working","water purifier service","purifier leaking"],"tenant_self","Often the tenant's if it is yours; the landlord's if it came with the flat.","none",
   ["The technician should check filters and water flow"],["Note the brand and model","Turn off the water supply to the unit if it is leaking"],["svc_03"]),
 T("fridge_issue","Refrigerator not cooling or noisy",["fridge not cooling","refrigerator problem"],"landlord","Provided appliances are often the landlord's; your own is yours. Check your agreement.","none",
   ["A check-up should identify the cause first"],["Check the plug and socket","Do not defrost with sharp tools"],["svc_04"]),
 T("gas_stove_issue","Gas stove or burner problem",["stove not lighting","burner clogged","gas stove repair"],"tenant_self","Usually yours if the stove is yours; the landlord's if it came with the flat.","caution",
   ["The technician should check the burners and connections"],["Turn the gas supply off at the regulator when not in use","If you smell gas, leave and call for help"],["svc_05"]),
 T("geyser_not_heating","Geyser not heating",["geyser not heating","no hot water","geyser tripping"],"landlord","Provided fixtures are often the landlord's; check your agreement.","caution",
   ["A check-up should find the cause (element, thermostat or supply) before repair","UC's public page mentions a warranty on geyser service and repair"],["Switch the geyser off at the wall","Check the MCB has not tripped","Do not open the unit"],["svc_07","svc_08"]),
 T("geyser_install_replace","Geyser installation or removal",["install geyser","replace geyser","remove geyser"],"landlord","If you are replacing a provided fixture, agree with the landlord first.","caution",
   ["Installation should include safe mounting and a pressure and leak check"],["Confirm the mounting wall can bear the weight","Agree with the landlord before replacing a provided geyser"],["svc_09"]),
 T("tap_leak","Dripping or leaking tap",["tap dripping","tap leaking","paani tapak raha hai"],"landlord",LL,"none",
   ["The professional should test for leaks before leaving"],["Close the isolation valve under the sink","Place a bucket underneath","Note when the dripping started"],["svc_10","svc_13"],
   [{"item":"Check other taps and the flush for leaks","why":"Older fittings in a rental often wear together"}]),
 T("pipe_leak_plumbing","Pipe leak or plumbing problem",["pipe leak","pipe se paani leak","blocked drain","low water pressure"],"landlord",LL,"caution",
   ["A consultation should find the source before any repair is agreed"],["Close the nearest valve or the main if it is flooding","Place a bucket and switch off sockets near the water","Take a photo of the leak"],["svc_13"]),
 T("ceiling_leak","Water dripping from the ceiling",["ceiling leak","water from ceiling","seepage from above"],"society_rwa","Often a common pipe or the flat above; tell your landlord and the society. Check your agreement.","caution",
   ["The source should be found before any repair; it may not be inside your flat"],["Ask whether the flat above has a leak","Keep light fittings and sockets away from the water","Take photos with dates"],["svc_13"]),
 T("damp_wall_seepage","Damp or seeping wall",["damp wall","wall seepage","seelan","patchy wall"],"landlord","Depends on the cause (pipe inside the wall, rain from outside, or the flat above). Check your agreement.","caution",
   ["The source should be found before repainting","UC's public page says wall waterproofing is not intended for active leakage"],["Note where and since when","Take photos for the landlord","Check whether it worsens after rain"],["svc_29","svc_27"]),
 T("paint_peeling_refresh","Peeling paint or repainting walls",["paint peeling","repaint","wall colour"],"landlord","Repainting is often agreed with the landlord, especially at move-out. Check your agreement.","none",
   ["Peeling paint can be a symptom of damp; find the cause before repainting"],["Check for damp behind the paint","Take photos","Ask the landlord before repainting"],["svc_27","svc_28"]),
 T("switch_loose_replace","Loose or broken switch or socket",["switch loose","socket broken","switch not working"],"landlord","Fixtures are often the landlord's; check your agreement.","caution",
   ["A licensed electrician should handle this; do not open the switchboard yourself"],["Switch off the MCB for that circuit if safe","Note which switch it is"],["svc_12","svc_15"]),
 T("electrical_general","Electrical fault or tripping",["mcb tripping","lights flickering","power fault"],"landlord","Wiring faults are often the landlord's; check your agreement.","caution",
   ["An electrician should find the fault before repair"],["Note when the tripping happens","Unplug appliances on that circuit","Do not open the switchboard"],["svc_15"]),
 T("drilling_hanging","Drilling holes or hanging items",["drill hole","hang tv","curtain rods","shelf"],"tenant_self","Usually yours, but check whether your agreement allows drilling.","none",
   ["Mark positions before drilling; check for pipes and wires"],["Decide the positions","Check the agreement on wall damage"],["svc_11"]),
 T("carpentry_furniture","Carpentry or furniture assembly",["bed assembly","carpenter","door not closing","furniture repair"],"tenant_self","Your own furniture is yours; built-in fittings are often the landlord's.","none",
   ["A consultation can clarify the work needed"],["Keep the parts and instructions together","Measure the space"],["svc_14","svc_17"]),
 T("deep_clean_home","Home deep cleaning",["deep clean","full house cleaning","move in cleaning","cleaning before guests"],"tenant_self","Usually the tenant's; some agreements require professional cleaning at move-out.","none",
   ["Choose furnished or unfurnished as it applies to your home"],["Clear surfaces and valuables","Note problem stains","Plan for ventilation"],["svc_18","svc_19","svc_20","svc_21","svc_22"],
   [{"item":"Pest check in kitchen and bathrooms","why":"A deep clean often shows where pests enter"}]),
 T("sofa_cleaning","Sofa or fabric cleaning",["sofa cleaning","sofa smell","musty sofa","mattress smell"],"tenant_self","Usually the tenant's.","none",
   ["Fabric type affects the method"],["Note stains and the fabric type","Clear the area around the sofa"],["svc_23"]),
 T("fan_cleaning","Ceiling fan cleaning",["fan cleaning","dusty fan"],"tenant_self","Usually the tenant's.","none",["Fans are usually cleaned on site"],["Clear the area under the fan"],["svc_24"]),
 T("pest_cockroach","Cockroaches or pests",["cockroaches","pest","insects in kitchen","drain pests"],"tenant_self","Often the tenant's for routine pest control; check your agreement.","none",
   ["Kitchen and bathroom pest control may require removing utensils"],["Clear under-sink areas and cabinets","Seal food","Note where you see them"],["svc_25"]),
 T("tile_grout_bathroom","Tile grouting or bathroom tiles",["tile grouting","grout cracked","bathroom tiles"],"landlord","Often the landlord's if it is wear and tear; check your agreement.","none",
   ["Tile grouting is listed under waterproofing and grouting on UC's public painting page"],["Take photos of the cracks","Check for damp near the tiles"],["svc_31"]),
 T("terrace_waterproofing","Terrace waterproofing",["terrace leak","roof seepage"],"landlord","Roof and terrace work is usually the landlord's or society's. Check your agreement.","none",
   ["This is usually decided with the landlord or society"],["Take photos","Ask the landlord or society first"],["svc_30"]),
 T("wall_panels","Wall panels or statement walls",["wall panels","accent wall"],"tenant_self","A change to the flat needs the landlord's agreement.","none",["A consultation can clarify the work"],["Ask the landlord first"],["svc_16"]),
]
json.dump(tax, open(f"{OUT}/taxonomy.json", "w", encoding="utf-8"), indent=1, ensure_ascii=False)
print(len(svc), "services;", len(tax), "triage entries")
