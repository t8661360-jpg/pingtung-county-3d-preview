import {villageModel,outsideVillage} from './victory-miniature-v596.js';
import {mountRivers,mountBeaches,smoothPolyline} from './visual-continuity-v596.js?v=29-u85';
import {networkTipLinks,stationApproachLinks} from './network-tips-v596.js?v=4';
import {addBoundaryBridges} from './boundary-bridges-v596.js?v=5';
import {GAOPING_REGION_BANKS,GAOPING_ESTUARY} from './gaoping-river-trace.js';
import {liucuo,shashe} from './liucuo-v596.js';
import {createStaticRenderPlan} from './static-render-v596.js';
import {createStaticInstanceCullPlan} from './instance-cull-v596.js';
import {kandingCrossings} from './kanding-crossings-v596.js';
import {crossingWater,crossingStrips} from './junction-streets-v596.js';
import {pt27Frontages} from './pt27-frontages-v596.js';
import {districtHalls,fangshanLayout,hallInsideTown,stationSites,stationLayout} from './civic-footprints-v596.js';
import {wetlandWalk,intakeAccess} from './bay-footway-v596.js';
import {linbianPump} from './linbian-pump-v596.js';
import {yingxia,bayCycleLink,cycleBasin} from './yingxia-v596.js';
import {bayCrossing,bridgeFaces,sixthChannel} from './sankong-v596.js';
import {bayJunction,bayUnderpass,parallelShoulder,chuantouShoulder} from './bay-junction-v596.js';
import {fangshanMouth} from './fangshan-mouth-model-v596.js';
import {mountFangshanMouth} from './fangshan-mouth-art-v596.js';
import {mountFirstBore} from './first-bore-art-v596.js';
import {provincialSeats} from './provincial-seat-v596.js';
import {deckClearance,bayContactPaths} from './underpass-v596.js';
import {streetContacts} from './ramp-contact-v596.js';
import {deckTie,bridgeBands,bayContactHeight} from './bay-deck-ties-v596.js';
import {expressways,junctionStreets,elevatedPlan} from './expressway-model-v596.js?v=v596-wide';
import {mountExpressways,addJunctionMenu} from './expressway-art-v596.js?v=v596-wide-20261221-1326';
import {bayApproachGuard,visitorLL,visitorPlan} from './bay-approach-v596.js';
import {addVisitorCenter} from './bay-visitor-art-v596.js';
import {bayRoadPaths,mountComparison} from './county-comparison-v596.js';
import {mountCoastalWaterArt} from './v549-coastal-water-art.js?v=v596-pond2';
import {mountTransportOverview} from './v548-transport-overview.js?v=v567';
import {NATIONAL3_EDGES,NATIONAL3_RECEIPT} from './national3-source-v552.js?v=v552';
import {viewportPixelRatio,cameraNear} from './v548-map-visibility-model.js?v=v548';
import {mountTravelPolish,mountCountyCorridors,countyCorridorAnchors} from './v547-travel-polish.js?v=v596-look';
import {LandmarkPassport} from './LandmarkPassport.js?v=v569';
import {createCountySession} from './county-session-v569.js?v=v569';
import {FrameGovernor,tierPixelRatio} from './webgl-perf-v569.js?v=v569';
import {mountQAIsolation} from './qa-isolation-v569.js?v=v569';
import {mountDsmInspector} from './dsm-qa-v571.js?v=v571';
import {strataTint} from './scene-qa-v571-model.js?v=v571';
import {PingtungAmbientAudio} from './PingtungAmbientAudio.js?v=v562';
import {mountCountyEcology} from './county-ecology-v562.js?v=v564';
import {planGateAtAnchor} from './landmark-focus-v564.js?v=v564';
import {ELUANBI_REFERENCE,planLighthouseAtAnchor,inspectLighthousePlinth} from './eluanbi-source-v579.js?v=world-receipt';
import {foundationSkirt,triangleSupportIndex} from './ground-contact-v560.js?v=v562';
import {appendSkirt,mountSkirts} from './ground-contact-v560-art.js?v=v593-chair';
import {SelfieFramingController} from './SelfieFramingController.js?v=v544';
import {mountV541Places} from './v541-place-art.js?v=v596-u62c';
import {populateLandmarkMenu,fitLandmarkFront} from './LandmarkMenuAndLODSync.js?v=v542';
import {mountAuditPanel} from './audit-inspector-panel.js?v=v569';
import {AuditPins3DManager} from './AuditPins3D.js?v=v540';
import {displayHeight} from './coastal-render-datum.js?v=v536';
import {safeTeleport,townshipFocus} from './map-navigator.js?v=v539';
import {groupedTowns,developerLayerVisibility} from './geography-art-v567.js?v=v567';
import {PRIMARY_ROAD_SOURCE} from './primary-road-source-v539.js?v=v539';
import {hengchunRoadReferences,HENGCHUN_ROAD_RECEIPT} from './hengchun-road-reference.js?v=v545';
import {OFFSHORE_ADMIN,OFFSHORE_FOCUS,DAPENG_BRIDGE_REFERENCE} from './offshore-admin-reference.js?v=v529';
import {loadHengchunDsm} from './hengchun-dsm-source.js?v=v536';
import {loadWorldcover} from './worldcover-v530-model.js?v=v531';
import {mountNanwanShore} from './nanwan-source-shore-art.js?v=v596-fold';
import {NANWAN_REVIEW} from './nanwan-source-shore.js?v=v596-fold';
import {makeRouteClearance} from './route-clearance-index.js?v=v531';
import {coverTexture,mountCoverScenery} from './worldcover-v530-art.js?v=v596-lakes-20261221-0815';
import {planInlandLakes,mountInlandLakes,inlandLakeWater} from './inland-lakes-v596.js?v=20261221-1100';
import {createViewLatch} from './view-latch-v555.js?v=v555';
import {TAI9_EAST} from './source-road-v530.js?v=v533';
import {mountSourceRoads as mountSourceRoadsBase} from './source-road-v530-art.js?v=v596-u79';
import {sourceBuildingRoadClearance,roadGapLedger as geographicRoadGapLedger} from './road-clearance-ledger-v594.js?v=v594';
import {roadGapLedger} from './continuity-v563.js?v=v563';
import {selectNationalSurfacePaths,summarizeNationalGround} from './national3-ground-v553.js?v=v556';
import {EXTRA_PROVINCIAL} from './extra-provincial-source.js?v=v533';
import {TAI24_SOURCE} from './tai24-source-reference.js?v=v528';
import {NORTHERN_ROAD_EXTENSIONS} from './official-road-patches.js?v=v523-north-approaches';
import {northernApproachProfile} from './northern-road-bridge-approaches.js?v=v596-u54-ramp';
import {mountCountyBeaches} from './beach-shore-art.js?v=v596-isle';
import {HUAQIAO_MARKET} from './donggang-market-reference.js?v=v522-waterfront';
import {makeLinbianRiver,makeLaisheRiver} from './linbian-river-model.js?v=20261205-linbian-gravel-ravine';
import {mountLinbianRiver,makeLinbianMouthClip,clipLinbianOutlet} from './linbian-river-art.js?v=v53-u70b';
import {overviewCenter,overviewFit} from './county-overview-fit.js?v=20261205-county-relief-fit';
import {applyMapOrbit,wrapBearing} from './county-camera-orbit.js?v=20261205-camera-orbit';
import {addFangshanRailEntry} from './fangshan-portal-art.js?v=v580-mesh-support';
import {addGangkouRiver} from './gangkou-river-art.js?v=v532';
import {addJialeshuiShore} from './jialeshui-shore-art.js?v=v591';
import {addSouthwestShore} from './southwest-shore-art.js?v=v591';
import {makeFangshanRelief} from './fangshan-relief-model.js?v=20261205-fangshan-recessed-ridgeline';
import {mountRidgeForest} from './ridge-forest-pilot.js?v=v574';
import {mountLandscapeMosaic} from './county-landscape-mosaic.js?v=art-v4';
import {pilotSurface} from './mainland-ridge-pilot.js?v=v536';
import {makeFangliaoOverpass} from './fangliao-overpass-profile.js?v=v596-rise2';
import {mountFangliaoOverpass} from './fangliao-overpass-art.js?v=v596-rise2';
import {FANG_LIAO_STATION,fangliaoFrontage} from './fangliao-station-layout.js';
import {addFangliaoStation} from './fangliao-station-art.js?v=v578';
import {fangliaoFoundationSpec} from './fangliao-foundation-v578.js?v=v578';
import {QINGZHOU_MAIN,qingzhouShore} from './qingzhou-main-beach-layout.js';
import {mountQingzhouMainBeach} from './qingzhou-main-beach.js';
import {southFoothillSurface} from './south-foothill-surface.js?v=20261205-fangshan-shared-ridge';
import {LEGACY_PLATFORM_NAMES,stationPlatformLayout} from './county-station-clearance.js';
import {addClearStation,addStationTag} from './county-station-clearance-art.js?v=v596-st7';
import {fitCountyPlatform} from './county-platform-foundation.js';
import {stationPad,planStationPad} from './station-support-v565.js?v=v566';
import {inRing,segmentRingDistance,exactCellCover,footprintConflict,routeFootprintIndex,ringDistance,pointRingDistance} from './footprint-support-v566.js?v=v566';
import {polygonCellCover} from './continuity-v563.js?v=v563';
import {ZHUTIAN_HERITAGE,placeZhutianHeritage} from './zhutian-heritage-layout.js?v=20261204-zhutian-historic';
import {addZhutianHeritage} from './zhutian-heritage.js?v=v596-scale';
import {makeDonggangMidRiver,mountDonggangMidRiver} from './donggang-mid-river.js?v=20261204-donggang-gravel-reflections';
import {makeNorthRailProfile} from './pingtung-north-rail-profile.js?v=v596-low';
import {addPingtungNorthStations} from './pingtung-north-stations.js?v=v596-st9';
import {densifyRoute,projectedBridgeElevation} from './route-rounded-corners.js';
import {buildLinbianRailProfile} from './linbian-rail-profile.js?v=v596-low';
import {plantRailSection,mountRailPierSupports,addLinbianStation,addLinbianRoadBridge} from './linbian-rail-art.js?v=v596-u81';
import {buildCivicStreetscape} from './county-civic-streetscape.js?v=v596-scale';
import {landscapeMaterials,addGroundedRoadFinish,addCivicGreens} from './county-landscape-finish.js?v=v596-grass4';
import {mountMapGestures} from './map-gestures.js?v=v540-qa-gesture';
import {advanceTapWalk,tapWalkRoute,tapGroundPoint} from './tap-walk-model.js';
import {createMotionContactAudit} from './motion-contact-audit-v590.js?v=v593-chair';
import * as T from 'three';
import {nearbyMainland} from './county-context-land.js';
import {VENUE_PINS} from './county-content.js';
import {COUNTY_SHORES} from './county-v48-shore.js?v=v535';
import {mountCoastalDisplayDatum} from './coastal-render-datum-art.js?v=v592';
import {countyLightRig} from './county-lighting-rig-v592.js?v=v592';
import {mountOriginalCountyTrain} from './county-v48-train.js?v=v577';
import {mountOriginalTownArt,ORIGINAL_STYLE_REV} from './county-v48-art.js?v=v596-prop3';
 import {decorativeRoadGuard} from './decorative-road-guard-v588.js?v=v588';
import {dryPlotFootprint,waterCorridor} from './county-water-clearance.js?v=v527';
import {makeGangkouRiver} from './gangkou-river-model.js';
import {SHUIDILIAO_JUNCTION} from './official-road-patches.js?v=v523-north-approaches';
import {buildAvatarModel} from './v48-art/avatar-model.js?v=v593';
import {advanceGaitPhase,countyGaitPose,gaitContactReceipt} from './county-gait-v593.js?v=v593';
import {settleContact,roadTopSampler} from './ground-contact-v560-art.js?v=v593-chair';
import {AVATAR_DEFAULTS,AVATAR_OPTIONS,normalizeAvatar} from './v48-art/avatar-wardrobe.js';
import {mountInterior} from './v48-art/interior.js?v=20261205-hengchun-food-stage';

import {makeTaiwuSurface} from './taiwu-relief-model.js';
import {makeNeishiCreek} from './neishi-creek-model.js';
import {makeNeishiRailBridge} from './neishi-crossing-profile.js?v=v526';
import {detailModel} from './neishi-detail-model.js?v=v526';
import {makeNeishiDetail} from './neishi-detail-art.js';
import {makeNanwanRelief} from './nanwan-relief-model.js';
import {makeNanwanReliefArt} from './nanwan-relief-art.js';
import {mountNeishiCreek} from './neishi-creek-art.js?v=v596-mouth';
import {TAIWU_MARKER} from './taiwu-walk-model.js';
import {FANGSHAN_PORTAL_WORLD,countyTowns,rasterCounty,mapToWorld,worldToMap,geo,railwayPoints as surveyedRailwayPoints,railwayStations,modelRoads,modelFerry,modelBeaches,modelSights,FENGGANG_MAIN_JUNCTION,LINBIAN_TRACK,LINBIAN_ROAD_BRIDGE,NORTH_RAIL_TRACK,DONGGANG_PROVINCE1_BRIDGE,FANG_LIAO_OVERPASS_W} from './county-geography.js?v=v579';
import {canStepAcrossLand,trainTrip,measureRoute,sampleRoute,hasClearFootprint,distanceToRoute,dryRoadSegments,groundedFootpath} from './county-world-model.js';
import {roundRoute} from './route-rounded-corners.js';
import {CAPE_BIRD_INFO,placeCapeBird} from './cape-bird.js?v=v579';
import {BAY_BRIDGE,saveCountyReturn} from './bay-crossing-model.js?v=swash-1537';
import {TRANSPORT_STYLE,roadScale,railScale} from './unified-transport-scale.js?v=v537';
import {insideSurveyShore,hillsideRail} from './south-hillside-rail.js?v=20261205-hillside-rail-r3';
import {makeGaopingCrossing,bridgeGrade} from './gaoping-crossing-model.js?v=20261205-gaoping-trunk';
import {addGaopingCrossing,clipGaopingMouth} from './gaoping-crossing-art.js?v=20261221-1815-east-bank';
import {fangliaoHarbor,portCountyEdge,portTownOutline} from './fangliao-harbor-model.js';
import {addFangliaoHarbor,clipFangliaoBasin} from './fangliao-harbor-art.js?v=v596-flat';
import {dapengLagoon} from './dapeng-lagoon-model.js?v=v596-round';
import {waterfrontModel} from './waterfront-v524-model.js?v=v596-round';
import {waterfrontMask,mountWaterfront} from './waterfront-v524-art.js?v=v596-u35-quay';
import {coastalSceneryMode} from './waterfront-scene-v558.js?v=v558';
import {mountHarborBuildings,civicWindows} from './harbor-source-v564-art.js?v=v596-civic';
import {mountMappedPonds} from './mapped-ponds-v557-art.js?v=v596-dike';
import {renderedMainRoadClearance,sourcePondTransportClearance,sourcePondBlocker} from './mapped-pond-road-clearance-v596.js';
import {addDapengLagoon} from './dapeng-lagoon-art.js?v=v596-round';
import {fillShoreNotches,notchFillPositions} from './shore-notch-fill-v596.js?v=20261221-1251';
import {countyBicycleRoads,nearestBicyclePoint,advanceCountyBike} from './county-road-bike.js';
// V5.96 river pass 3: remember every drawn source road (not analysis-only
// plans) so rivers can pass under them with a small bridge.
const drawnSourceRoads=[];
const mountSourceRoads=(scene,paths,options={})=>{const out=mountSourceRoadsBase(scene,paths,options);if(!options.analysisOnly)for(const p of paths)if(p?.points?.length>1&&p.status!=='horizontal-reference-only')drawnSourceRoads.push({name:p.name,points:p.points,half:p.drawHalfWidth??p.halfWidth??.03});return out;};
const $=s=>document.querySelector(s),host=$('#world'),live=$('#live'),choice=$('#town');
const colors=['#9bc88c','#76b99a','#b8d7a0','#a4c69d','#b8d7a0','#9bc88c'];
const outlineOf=t=>t.id==='T16'?portTownOutline(t.shape,geo,worldToMap):t.shape;
const mainlandShore=portCountyEdge(COUNTY_SHORES[0],geo,worldToMap);
const overviewOutline=[...mainlandShore,...COUNTY_SHORES[1]].map(p=>mapToWorld(...p));
const overviewOrigin=overviewCenter(overviewOutline);
const overviewPoints=[...overviewOutline,...[
 [120.753,22.629,10],[120.767,22.601,9.3],[120.722,22.763,7.8],
 [120.719,22.39,6],[120.812,22.127,3.5],
].map(([lon,lat,height])=>[...geo(lon,lat),height])];
const waterfront=waterfrontModel(geo);
const townAt=rasterCounty(document.createElement('canvas'),outlineOf),donggangMid=makeDonggangMidRiver(geo),bayLand=dapengLagoon(geo),harbor=fangliaoHarbor(geo),gaoping=makeGaopingCrossing(geo),landAt=(x,z)=>{if(waterfront.water(x,z))return waterfront.bridgeY(x,z)>.1||bayLand.withinDeck(x,z)?'main':null;if(harbor.water(x,z)||gaoping.inWater(x,z))return null;if(bayLand.water(x,z))return bayLand.withinDeck(x,z)?'main':null;const q=townAt(x,z);return q==='T22'?'isle':q&&(!donggangMid.sample(x,z)||projectedBridgeElevation([x,z],DONGGANG_PROVINCE1_BRIDGE,.54)>.15)?'main':null;};
for(const group of groupedTowns(countyTowns)){const opt=document.createElement('optgroup');opt.label=group.label;for(const d of group.towns){const o=document.createElement('option');o.value=d.id;o.textContent=d.name;opt.append(o);}choice.append(opt);}
host.dataset.townshipGroups=JSON.stringify(groupedTowns(countyTowns).map(g=>({label:g.label,count:g.towns.length})));
const developerEnabled=()=>Boolean($('#v547-qa-toggle')?.checked);
const session=createCountySession(new URLSearchParams(location.search).get('mode'),()=>globalThis.localStorage);const sessionStorageBackend=session.storage;host.dataset.sessionMode=session.mode;host.dataset.sessionStorageMode=session.persistent?'persistent-player':session.mode==='qa'?'memory-only-qa':'memory-fallback-player';
const perfParams=new URLSearchParams(location.search);
try{
 const sc=new T.Scene();sc.background=new T.Color('#a9d5e6');sc.fog=new T.FogExp2('#b4dbe6',.00115);
 const staticRender=createStaticRenderPlan(sc,{enabled:perfParams.get('perfOptimize')!=='0',profile:perfParams.get('perfProfile')==='1',portableFallback:['1','2'].includes(perfParams.get('perfPortableBatch')),portableMerge:perfParams.get('perfPortableBatch')==='2',portableCell:Number(perfParams.get('perfPortableCell'))||undefined});
 const r=new T.WebGLRenderer({antialias:true,powerPreference:'low-power'});
 staticRender.attach(r);
 const instanceCull=createStaticInstanceCullPlan(sc,{enabled:perfParams.get('perfInstanceCull')!=='0',diagnostics:perfParams.get('perfProfile')==='1'});
 instanceCull.attach(r);
 const mobileArt=matchMedia('(max-width:720px)').matches;
 let viewportDirty=false,contextLost=false,frameId=0,perfReportAt=-Infinity;
 const governor=new FrameGovernor({mobile:mobileArt,onChange:()=>{viewportDirty=true;}});host.dataset.webglContext='active';host.dataset.qualityTier=governor.tier.name;
 r.setPixelRatio(Math.min(devicePixelRatio||1,mobileArt?1.2:1.62));r.outputColorSpace=T.SRGBColorSpace;
 r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.0;
 // Warm directional light and cooler sky fill; preserve mobile shadow budget.
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
 r.domElement.setAttribute('aria-label','屏東縣立體場景（美術重製測試）');
 host.prepend(r.domElement);
 const cam=new T.PerspectiveCamera(40,1,.2,3500);
 const skyFill=new T.HemisphereLight('#e3f2ff','#6e8b4f',1.25);sc.add(skyFill);
 const sun=new T.DirectionalLight('#ffe7c6',3.7);sun.position.set(-9,18,10);
 const countyAirSunDirection=new T.Vector3(-9,18,10).normalize();
 sun.castShadow=true;sun.shadow.mapSize.set(mobileArt?1024:1536,mobileArt?1024:1536);
 Object.assign(sun.shadow.camera,{left:-30,right:30,top:30,bottom:-30,far:100});
 // bias added in the V5.96 look pass: without it the flat plains self-shadowed
 // in long stripes and triangles (shadow acne) that read as pale streaks.
 sun.shadow.normalBias=.04;sun.shadow.bias=-.0006;sc.add(sun,sun.target);
 const mat=c=>new T.MeshStandardMaterial({color:c,roughness:.86});
 const illustrativeArt=new URLSearchParams(location.search).get('art')==='1';
 const [worldcover,hengchunDsm,guideData]=await Promise.all([loadWorldcover(),loadHengchunDsm(),fetch(new URL('./pingtung-map-data.json?v=v539',import.meta.url)).then(r=>{if(!r.ok)throw Error('township guide unavailable');return r.json();}).catch(e=>{console.warn('guide fallback',e);return {townships:[]};})]);
 const guideById=new Map(guideData.townships.map(t=>[t.modelId,t]));
 const focusByTown=new Map(countyTowns.map(t=>[t.id,townshipFocus(t,guideById.get(t.id),{geo,townAt,landAt})]));
 host.dataset.townshipAnchors=JSON.stringify([...focusByTown].map(([id,v])=>({id,source:v.source,point:v.point})));
 const inlandLakes=planInlandLakes(worldcover,geo,landAt);
 const sourceCover=coverTexture(worldcover,geo,inlandLakes);
 const finish=landscapeMaterials({decorativeFields:illustrativeArt,sourceCover});host.dataset.coverTransition=JSON.stringify(sourceCover.receipt);
 host.dataset.landcoverSource='ESA-WorldCover-2021-v200';
 host.dataset.landscapeMode=illustrativeArt?'illustration':'geographic-review';
 const linbianWaterModel=makeLinbianRiver(geo),linbianMouthClip=makeLinbianMouthClip(linbianWaterModel,landAt);
 clipLinbianOutlet(finish.relief,linbianMouthClip);
 clipLinbianOutlet(finish.plain,linbianMouthClip);
 // V5.17: all visible land layers exclude the existing CPU basin mask.
 clipFangliaoBasin(finish.plain,harbor);
 clipFangliaoBasin(finish.relief,harbor.visibleSea,harbor);
 clipGaopingMouth(finish.relief,gaoping.mouthClip);
 clipGaopingMouth(finish.plain,gaoping.mouthClip);
 const clipWaterfront=waterfrontMask([waterfront.sea.ring,waterfront.river.ring,bayLand.outline]);clipWaterfront(finish.plain);clipWaterfront(finish.relief);

 // 128x128 segments: the distance haze is evaluated per vertex, so a single
 // quad tinted the near sea with far-distance haze (and made denser water
 // meshes such as the Fangliao harbour read as a dark disc).
 const ground=new T.Mesh(new T.PlaneGeometry(2300,2300,128,128),finish.water);ground.rotation.x=-Math.PI/2;ground.position.y=-.73;sc.add(ground);
 // The original sandy beveled miniature base now follows the county's dissolved exterior.
 // Only Pingtung mainland and Xiaoliuqiu are outlined, never its inland boundaries.
 const mainlandBaseMaterials=[];let strataSideVertices=0,strataMeshes=0;
 for(const ring of [mainlandShore,...COUNTY_SHORES.slice(1)]){
  let world=ring.map(([x,y])=>mapToWorld(x,y));if(ring===mainlandShore){const filled=fillShoreNotches(world);world=filled.points;host.dataset.shoreNotchFill=String(filled.removed);if(filled.triangles.length){const g=new T.BufferGeometry();const pos=notchFillPositions(filled.triangles),uv=new Float32Array(pos.length/3*2);for(let i=0;i<pos.length/3;i++){uv[i*2]=pos[i*3];uv[i*2+1]=-pos[i*3+2];}g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.computeVertexNormals();const fill=new T.Mesh(g,finish.plain);fill.name='海岸階梯補平（美術示意）';fill.receiveShadow=true;sc.add(fill);}}
  const points=world.map(([wx,wz])=>new T.Vector2(wx,-wz));
  const shore=new T.ExtrudeGeometry(new T.Shape(points),{depth:.75,steps:4,bevelEnabled:false});
  shore.rotateX(-Math.PI/2);const pos=shore.getAttribute('position'),normal=shore.getAttribute('normal'),colors=new Float32Array(pos.count*3);for(let i=0;i<pos.count;i++){colors.set(strataTint(pos.getY(i),normal.getY(i)),i*3);if(Math.abs(normal.getY(i))<=.5)strataSideVertices++;}shore.setAttribute('color',new T.BufferAttribute(colors,3));strataMeshes++;const baked=new T.Mesh(shore,ring===mainlandShore?clipLinbianOutlet(clipGaopingMouth(clipFangliaoBasin(mat('#f1ddab'),harbor.wallClip,harbor,harbor.visibleSea),gaoping.mouthClip),linbianMouthClip):mat('#f1ddab'));baked.material.vertexColors=true;/* Its top sits 0.005 below the plain, and the coastal display datum compresses that to 0.0006: push it back in depth so the sand base cannot z-fight through the plains as pale striped triangles. */baked.material.polygonOffset=true;baked.material.polygonOffsetFactor=2;baked.material.polygonOffsetUnits=8;baked.position.y=-.755;baked.receiveShadow=true;if(ring===mainlandShore){clipWaterfront(baked.material);mainlandBaseMaterials.push(baked.material);}sc.add(baked);
  if(ring===mainlandShore)host.dataset.fangliaoBaseMasks=String(baked.material.userData.fangliaoMaskCount??0);
 }
 host.dataset.dioramaStrata=JSON.stringify({mode:'side-vertex-colors-existing-footprint',meshes:strataMeshes,sideVertices:strataSideVertices,depth:.75,steps:4,physicalDatumChanged:false,extraMeshes:0});
 host.dataset.originalStyleRev=ORIGINAL_STYLE_REV;host.dataset.connectedLandmasses=String(COUNTY_SHORES.length);
 // Draw geographic context below the county surface, never into the walking mask.
 const backdropShapes=nearbyMainland.map(ring=>new T.Shape(ring.map(([lon,lat])=>{
  const [x,z]=geo(lon,lat);return new T.Vector2(x,-z);
 })));
 const backdropGeometry=new T.ShapeGeometry(backdropShapes);
 backdropGeometry.rotateX(-Math.PI/2);
 const hinterland=new T.Mesh(backdropGeometry,clipLinbianOutlet(clipGaopingMouth(clipFangliaoBasin(mat('#819779'),harbor.visibleSea,harbor),gaoping.mouthClip),linbianMouthClip));
 hinterland.position.y=-.17;clipWaterfront(hinterland.material);sc.add(hinterland);
 host.dataset.contextLand=String(backdropShapes.length);
 for(const [i,d] of countyTowns.entries()){
  const segments=outlineOf(d).match(/M[^Z]+Z/gi)||[];
  const shapes=segments.map(v=>{
   const nums=v.match(/-?\d+(?:\.\d+)?/g)?.map(Number)??[];const pts=[];
   for(let k=0;k<nums.length;k+=2){const [x,z]=mapToWorld(nums[k],nums[k+1]);pts.push(new T.Vector2(x,-z));}
   return new T.Shape(pts);
  }).filter(s=>s.getPoints().length>=3);
  const g=new T.ShapeGeometry(shapes);g.rotateX(-Math.PI/2);const mesh=new T.Mesh(g,finish.plain);mesh.receiveShadow=true;sc.add(mesh);
 }
 const countyBay=addDapengLagoon(sc,bayLand,geo);
 const waterfrontArt=mountWaterfront(sc,waterfront,bayLand,geo);host.dataset.waterfrontRevision='v530-connected-outlet';host.dataset.waterfrontGeometry=JSON.stringify(waterfrontArt);
 const fishingHarbor=addFangliaoHarbor(sc,harbor,finish.water);
 host.dataset.fangliaoFishingBoats=String(fishingHarbor.boats);
 host.dataset.fangliaoVesselSupport=JSON.stringify(fishingHarbor.vesselSupport);
 host.dataset.fangliaoMaskRevision='v519-shared-basin-and-base-sea-cut';
 host.dataset.fangliaoPlainMasks=String(finish.plain.userData.fangliaoMaskCount??0);
 host.dataset.fangliaoReliefMasks=String(finish.relief.userData.fangliaoMaskCount??0);
 host.dataset.fangliaoContextMasks=String(hinterland.material.userData.fangliaoMaskCount??0);
 const twinSpans=staticRender.capture('gaoping-crossing',()=>addGaopingCrossing(sc,gaoping,(x,z)=>!!townAt(x,z)));
 host.dataset.gaopingHistoricSpans=String(twinSpans.oldSpans);
 host.dataset.gaopingRiverSections=String(twinSpans.riverSections);
 host.dataset.dapengLagoonShore=String(countyBay.shoreVertices);host.dataset.dapengBridgeArt=JSON.stringify(countyBay.frameReceipt);
 function bar(a,b,y,width,color){
  const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
  const e=new T.Mesh(new T.BoxGeometry(width,.09,l+.03),mat(color));
  e.position.set((a[0]+b[0])/2,y,(a[1]+b[1])/2);e.rotation.y=Math.atan2(dx,dz);sc.add(e);
 }
 const coastalEnd=modelRoads.find(x=>x.name.startsWith('台26線'));
 const roads=modelRoads.filter(x=>x!==coastalEnd);
 if(coastalEnd)roads.push({name:coastalEnd.name,points:coastalEnd.points.slice(0,-1)});
 const candidates=coastalEnd?dryRoadSegments(coastalEnd.points.slice(-2),landAt,.58,.43,0):[];
 // Keep only the portion attached to the interior road. Do not paint a
 // detached rectangle of road on the far side of a shoreline indentation.
 const dryEnd=[];
 for(const edge of candidates){
  const prev=dryEnd.length?dryEnd.at(-1)[1]:coastalEnd.points.at(-2);
  if(Math.hypot(edge[0][0]-prev[0],edge[0][1]-prev[1])>1e-6)break;
  dryEnd.push(edge);
 }
 const bikeRoads=countyBicycleRoads(roads);
 const bikeMeshes=new T.Group(),bikeContacts=[],scooterContacts=[];sc.add(bikeMeshes);bikeMeshes.visible=false;
 for(const z of [-.61,.61]){
  const wheel=new T.Mesh(new T.TorusGeometry(.37,.046,7,18),mat('#243f3e'));
  wheel.rotation.y=Math.PI/2;wheel.position.set(0,.39,z);bikeMeshes.add(wheel);bikeContacts.push(wheel);
 }
 const frame=(a,b)=>{
  const u=new T.Vector3(...a),v=new T.Vector3(...b),bar=new T.Mesh(new T.CylinderGeometry(.055,.055,u.distanceTo(v),7),mat('#28685f'));
  bar.position.copy(u).lerp(v,.5);bar.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.sub(u).normalize());bikeMeshes.add(bar);
 };
 frame([0,.39,-.61],[0,.86,-.22]);frame([0,.86,-.22],[0,.76,.39]);frame([0,.76,.39],[0,.39,.61]);frame([0,.39,.61],[0,.39,-.61]);frame([0,.76,.39],[0,.95,.4]);
 const scooterMesh=new T.Group();scooterMesh.visible=false;sc.add(scooterMesh);
 for(const z of [-.55,.55]){
  const wheel=new T.Mesh(new T.CylinderGeometry(.30,.30,.13,14),mat('#263636'));wheel.rotation.z=Math.PI/2;wheel.position.set(0,.30,z);scooterMesh.add(wheel);scooterContacts.push(wheel);
 }
 function scooterBox(w,h,d,x,y,z,c){
  const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat(c));m.position.set(x,y,z);scooterMesh.add(m);return m;
 }
 scooterBox(.50,.23,1.42,0,.42,-.03,'#b2704d');scooterBox(.46,.47,.33,0,.66,.46,'#d48b56');
 scooterBox(.47,.15,.62,0,.65,-.27,'#423a30');scooterBox(.65,.07,.11,0,.91,.4,'#756958');
 scooterBox(.28,.14,.05,0,.76,.64,'#f8dca3');
 const arterial=roads.findIndex(r=>r.name.startsWith('台1線'));
 const coastOriginal=roads[arterial].points,creekModel=makeNeishiCreek(geo);
 const drySurvey=mainlandShore.map(p=>mapToWorld(...p));
 const surveyLand=(x,z)=>insideSurveyShore([x,z],drySurvey)?'main':null;
 // Preserve the former miniature as an explicit illustration; the geographic
 // candidate must not use its invented eastward rail shift.
 const legacyHillside=hillsideRail(geo,surveyedRailwayPoints,surveyLand);
 const hillside=illustrativeArt?legacyHillside:hillsideRail(geo,surveyedRailwayPoints,surveyLand,{shift:0});
 const railwayPoints=illustrativeArt?hillside.points:surveyedRailwayPoints;
 host.dataset.hillsideRail=illustrativeArt?'illustrative-offset':'source-aligned';
 host.dataset.transportWidthRevision='v537-fixed-cross-sections';
 host.dataset.transportScale=JSON.stringify(TRANSPORT_STYLE);
 const routes=[{points:railwayPoints,halfWidth:.48,buffer:.55},...roads.map(x=>({points:x.points,halfWidth:.69,buffer:.55})),...dryEnd.map(points=>({points,halfWidth:.69,buffer:.55}))];
 const dryTail=dryEnd.length?[dryEnd[0][0],...dryEnd.map(a=>a[1])]:[];
 const fangliaoOverpass=makeFangliaoOverpass(FANG_LIAO_OVERPASS_W,roads[arterial].points);
 const northernApproaches=Object.values(NORTHERN_ROAD_EXTENSIONS).map(r=>northernApproachProfile(r.points.map(p=>geo(...p)),gaoping.inWater));
 const northRoadHeight=(x,z)=>Math.max(0,...northernApproaches.map(a=>a.height(x,z)));
 const mouth596=fangshanMouth(geo,coastOriginal,mainlandShore.map(p=>mapToWorld(...p)));
 const bridgeRise=(x,z)=>Math.max(mouth596.rise(x,z),northRoadHeight(x,z),fangliaoOverpass.height([x,z]),projectedBridgeElevation([x,z],LINBIAN_ROAD_BRIDGE,.57),projectedBridgeElevation([x,z],DONGGANG_PROVINCE1_BRIDGE,.57));
 // V5.96: the ground follows a river bridge only on its approach embankments.
 // Under the span itself the river stays open (it used to be filled by a raised
 // band of terrain that read as a box dam); the deck gets a shell and piers.
 // V5.96 hourly: the embankment follows the road that carries the bridge (台1,
 // 台17) and fades out .12-.26 beside it, instead of lifting a .57-wide band
 // that raised side streets (潮州路 by the 東港溪 台1 bridge) onto a hidden
 // 0.3-0.46 step with a vertical wall where the band ended.
 const approachCarriers=new Map(),carriersOf=span=>{if(!approachCarriers.has(span))approachCarriers.set(span,roads.map(r=>r.points).filter(line=>[span[0],span.at(-1)].every(q=>line.some(p=>Math.hypot(p[0]-q[0],p[1]-q[1])<.3))));return approachCarriers.get(span);};
 const distanceToLines=(p,lines)=>{let m=Infinity;for(const line of lines)for(let k=1;k<line.length;k++){const a=line[k-1],b=line[k],dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz,t=l>0?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/l)):0;m=Math.min(m,Math.hypot(a[0]+dx*t-p[0],a[1]+dz*t-p[1]));}return m;};
 const approachOnly=(p,span)=>{const a=span[0],b=span.at(-1),dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),t=L>0?((p[0]-a[0])*dx+(p[1]-a[1])*dz)/L:0;if(t>.12&&t<L-.12)return 0;const h=projectedBridgeElevation(p,span,.57);if(!(h>0))return 0;const lines=carriersOf(span);return lines.length?h*(1-T.MathUtils.smoothstep(distanceToLines(p,lines),.12,.26)):h;};
 const groundBridgeRise=(x,z)=>Math.max(mouth596.rise(x,z),northRoadHeight(x,z),fangliaoOverpass.height([x,z]),approachOnly([x,z],LINBIAN_ROAD_BRIDGE),approachOnly([x,z],DONGGANG_PROVINCE1_BRIDGE));
 const riverDeckAt=p=>Math.max(projectedBridgeElevation(p,LINBIAN_ROAD_BRIDGE,.57),projectedBridgeElevation(p,DONGGANG_PROVINCE1_BRIDGE,.57));
 const finishedRoads=roads.map(r=>densifyRoute(r.points));
 // V5.96 hourly: the river road bridges are straight structures; the rounded
 // route bowed between the two abutments (東港溪 台1線), so deck and road parted.
 // V5.96 hourly (U24): past each abutment the straight deck met the source
 // route at a sharp kink, and the 1.07 approach ramp (projected on the deck
 // axis) dropped unevenly where the road veered off it, so the descent read as
 // a twisted dark strip. Leave the abutment along the deck axis and swing back
 // to the source route over ~1.5 with a cubic Hermite curve.
 let bridgeEndBlends=0;const blendBridgeEnd=(line,at,dir)=>{const P0=line[at],Q=line[at-dir];if(!P0||!Q)return 0;let run=0,e=at;while(line[e+dir]&&run<1.5){run+=Math.hypot(line[e+dir][0]-line[e][0],line[e+dir][1]-line[e][1]);e+=dir;}if(run<1.2||!line[e+dir])return 0;const P1=line[e],N=line[e+dir],l0=Math.hypot(P0[0]-Q[0],P0[1]-Q[1]),l1=Math.hypot(N[0]-P1[0],N[1]-P1[1]);if(!(l0>0&&l1>0))return 0;const m0=[(P0[0]-Q[0])/l0*run,(P0[1]-Q[1])/l0*run],m1=[(N[0]-P1[0])/l1*run,(N[1]-P1[1])/l1*run],n=Math.max(6,Math.ceil(run/.16)),pts=[];for(let j=1;j<n;j++){const t=j/n,t2=t*t,t3=t2*t,h00=2*t3-3*t2+1,h10=t3-2*t2+t,h01=-2*t3+3*t2,h11=t3-t2;pts.push([h00*P0[0]+h10*m0[0]+h01*P1[0]+h11*m1[0],h00*P0[1]+h10*m0[1]+h01*P1[1]+h11*m1[1]]);}if(dir>0)line.splice(at+1,e-at-1,...pts);else line.splice(e+1,at-e-1,...pts.reverse());return 1;};
 let straightenedSpans=0;for(const span of [LINBIAN_ROAD_BRIDGE,DONGGANG_PROVINCE1_BRIDGE])for(const line of finishedRoads){const near=p=>{let k=-1,best=.08;line.forEach((q,i)=>{const e=Math.hypot(q[0]-p[0],q[1]-p[1]);if(e<best){best=e;k=i;}});return k;};const i=near(span[0]),j=near(span.at(-1));if(i<0||j<0||Math.abs(j-i)<2)continue;const lo=Math.min(i,j),hi=Math.max(i,j),A=line[lo],B=line[hi];for(let k=lo+1;k<hi;k++){const t=(k-lo)/(hi-lo);line[k]=[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t];}straightenedSpans++;bridgeEndBlends+=blendBridgeEnd(line,hi,1)+blendBridgeEnd(line,lo,-1);}
 // Width is a cartographic convention, not dependent on bridge, station,
 // latitude, rail proximity or camera; preserve original source centerlines.
 const roadVisual=TRANSPORT_STYLE.roadScale;
 const narrowed=roadScale,widthForRoad=roadScale;
 const roadJunctions=[FENGGANG_MAIN_JUNCTION,geo(...SHUIDILIAO_JUNCTION),modelRoads.find(x=>x.name.startsWith('台26線')).points[0]];
 const arterialReport=addGroundedRoadFinish(sc,[finishedRoads[arterial]],(_,p)=>bridgeRise(...p),narrowed,{arterial:true,bridgeDeckAt:p=>Math.max(fangliaoOverpass.height(p),mouth596.rise(...p)),junctions:roadJunctions});
 host.dataset.fangliaoRoadSurface=sc.getObjectByName('道路連續表面-bridgeStructure')?'shared-ribbon':'missing';
 const otherRoadReport=addGroundedRoadFinish(sc,[...finishedRoads.filter((_,i)=>i!==arterial),dryTail],(_,p)=>Math.max(northRoadHeight(...p),projectedBridgeElevation(p,LINBIAN_ROAD_BRIDGE,.57),projectedBridgeElevation(p,DONGGANG_PROVINCE1_BRIDGE,.57)),widthForRoad,{junctions:roadJunctions,shoulderEdge:chuantouShoulder(geo)});
 host.dataset.roadRibbonAudit=JSON.stringify([...arterialReport,...otherRoadReport]);
 // Render compact bridge supports only on the source-derived wet span. This
 // is an approximate county-side bridge approach, not the complete structure.
 for(const a of northernApproaches)for(const [x,z,yaw] of a.span){
  const y=gaoping.surface(z),top=.47,h=top-y;
  if(h<.05)continue;
  const pier=new T.Mesh(new T.BoxGeometry(.18*roadVisual,h,.20*roadVisual),mat('#b1ab99'));pier.position.set(x,y+h/2,z);pier.rotation.y=yaw;sc.add(pier);
  const cap=new T.Mesh(new T.BoxGeometry(.57*roadVisual,.08,.22*roadVisual),mat('#c7c0ac'));cap.position.set(x,top-.04,z);cap.rotation.y=yaw;sc.add(cap);
 }
 host.dataset.northRoadApproaches=JSON.stringify(northernApproaches.map(a=>({wetLength:a.wetLength,piers:a.span.length})));
 host.dataset.roadVisualScale=String(roadVisual);
 const overpassArt=staticRender.capture('fangliao-overpass',()=>mountFangliaoOverpass(sc,fangliaoOverpass,(p,r)=>hasClearFootprint(p,r,routes.slice(0,1)),roadVisual));
 host.dataset.fangliaoOverpassPosts=String(overpassArt.posts);
 host.dataset.linbianRoadBridge=String(staticRender.capture('linbian-road-bridge',()=>addLinbianRoadBridge(sc,LINBIAN_ROAD_BRIDGE,roadVisual,.49)));
 host.dataset.donggangRoadBridge=String(staticRender.capture('donggang-road-bridge',()=>addLinbianRoadBridge(sc,DONGGANG_PROVINCE1_BRIDGE,roadVisual,.49)));
 host.dataset.dryCapeRoad=String(dryEnd.length);host.dataset.straightenedBridgeSpans=String(straightenedSpans);host.dataset.bridgeEndBlends=String(bridgeEndBlends);
 const rail=measureRoute(railwayPoints),linbian=buildLinbianRailProfile(rail,LINBIAN_TRACK),neishiBridge=makeNeishiRailBridge(geo,rail,creekModel);
 host.dataset.neishiRailBridge=JSON.stringify({active:neishiBridge.active,sourceGap:neishiBridge.sourceGap,waterGap:neishiBridge.waterGap,rise:neishiBridge.rise??0});
 const portalIndex=rail.points.findIndex(p=>Math.hypot(p[0]-FANGSHAN_PORTAL_WORLD[0],p[1]-FANGSHAN_PORTAL_WORLD[1])<1e-8);
 const portalAt=portalIndex>=0?rail.prefix[portalIndex]:rail.length;
 const fangshanPortal=portalIndex>=0?addFangshanRailEntry(sc,rail,portalAt):null;
 host.dataset.fangshanRailExtension=String(Boolean(fangshanPortal));
 const footingClear=routes.slice(1).map(p=>({...p,halfWidth:.58,buffer:.10}));
 const north=makeNorthRailProfile(rail,NORTH_RAIL_TRACK),gaopingGrade=bridgeGrade(geo,rail),hillGrade=d=>{if(!illustrativeArt)return 0;const p=sampleRoute(rail,d);return p?hillside.grade(p.x,p.z):0;},heightOnTrack=d=>Math.max(linbian.height(d),north.height(d),gaopingGrade.height(d),hillGrade(d),neishiBridge.height(d));
 const firstBore=mountFirstBore(sc,rail,geo,heightOnTrack);
 host.dataset.firstBore=JSON.stringify(firstBore);
 const railArtScale=railScale;
 const combined={...linbian,miniatureAt:railArtScale,surfaceEnd:Math.min(rail.length,portalAt+(fangshanPortal?.railEnd??1.30)),otherAnchors:[...north.anchors,...gaopingGrade.anchors,...neishiBridge.anchors],otherPierIntervals:[[north.riseStart,north.releaseEnd],[gaopingGrade.start,gaopingGrade.end],...neishiBridge.pierIntervals],scaledTrack:railArtScale,groundedAt:d=>{const p=sampleRoute(rail,d);return p&&hillGrade(d)>.012&&creekModel.distanceTo([p.x,p.z])>.18;},section:d=>{const at=sampleRoute(rail,d);return at?{...at,rise:heightOnTrack(d)}:null;}};
 const northStation=staticRender.capture('northern-stations',()=>addPingtungNorthStations(sc,north));
 host.dataset.pingtungStationHeight=northStation.rise.toFixed(3);host.dataset.chaozhouStationHeight=northStation.chao.rise.toFixed(3);
 const built=plantRailSection(sc,rail,combined,(x,z,r)=>(landAt(x,z)==='main'||gaoping.inWater(x,z))&&!donggangMid.sample(x,z,r+.08)&&creekModel.distanceTo([x,z])>r+.16&&hasClearFootprint([x,z],r+.08,footingClear));
 host.dataset.coastalArtRevision='v515-continuous-portal-liner';
 if(fangshanPortal)host.dataset.portalArt=JSON.stringify({opening:fangshanPortal.opening,spring:fangshanPortal.spring,crown:fangshanPortal.crown,scale:fangshanPortal.miniatureScale,coverDepth:fangshanPortal.coverDepth,linerStart:fangshanPortal.linerStart,linerEnd:fangshanPortal.linerEnd,linerSections:fangshanPortal.linerSectionCount,handoff:fangshanPortal.handoff});
 host.dataset.railWidthAudit=JSON.stringify(built.width);host.dataset.railSleepers=String(built.ties);
 host.dataset.linbianTrackHeight=linbian.height(linbian.station).toFixed(3);
 const linbianScene=staticRender.capture('linbian-station',()=>addLinbianStation(sc,linbian));
 const zhSection=north.section(north.zhutian);
 const zhOld=placeZhutianHeritage(geo(...ZHUTIAN_HERITAGE.at),[zhSection.x,zhSection.z],zhSection.heading,points=>
  points.every(p=>landAt(...p)==='main'&&hasClearFootprint(p,0,routes)));
 if(zhOld){
  host.dataset.zhutianHistoricCenter=[zhOld.x,zhOld.z].map(v=>v.toFixed(2)).join(',');
  host.dataset.zhutianModernHeight=zhSection.rise.toFixed(2);
  modelSights.push({point:[zhOld.x,zhOld.z],name:ZHUTIAN_HERITAGE.name,description:'保留日式四柱木構、寄棟式屋頂與水井；旁邊高架是現今營運的竹田站。場景是遊戲縮尺。',source:ZHUTIAN_HERITAGE.source,model:'zhutian-old-station'});
 }

 const visitorRing=visitorLL.map(p=>geo(...p));
 const bayRoads=bayRoadPaths(geo),bayClear=makeRouteClearance(bayRoads);
 const qingzhou=qingzhouShore(geo,landAt,p=>hasClearFootprint(p,.14,routes)&&distanceToRoute(p,modelFerry)>.9);
 const animateQing=qingzhou?mountQingzhouMainBeach(sc,qingzhou,(x,z)=>bayClear([x,z],.075)&&pointRingDistance([x,z],bayLand.footprint)>.09&&pointRingDistance([x,z],visitorRing)>.075&&landAt(x,z)==='main'&&hasClearFootprint([x,z],.19,routes)):null;
 host.dataset.qingzhouShoreSamples=String(qingzhou?.chain.length??0);
 if(!qingzhou)$('#qingzhou-swash-view').hidden=true;
 const donggangMesh=mountDonggangMidRiver(sc,donggangMid);
 host.dataset.donggangRiverGravel=String(donggangMesh.getObjectByName('東港溪彎內礫灘').userData.barCount);
 host.dataset.donggangRiverReflections=String(donggangMesh.getObjectByName('東港溪流向細紋').userData.strokeCount);
 host.dataset.donggangRiverCrossing=donggangMid.center.map(x=>x.toFixed(3)).join(',');
 const stationParts=fangshanLayout(geo,railwayPoints,distanceToRoute);
 const clearPlatforms=[],stationModels=[];
 for(const d of railwayStations){
  if(!LEGACY_PLATFORM_NAMES.includes(d.name))continue;
  const site=stationSites.find(s=>s.station===d.name);
  if(site){
   const layout=stationLayout(site,geo,railwayPoints,segmentRingDistance,ringDistance);
   if(layout){clearPlatforms.push(layout);continue;}
  }
  if(d.name==='枋山'){
   clearPlatforms.push({name:d.name,position:stationParts[0].point,length:.8,width:.32,parts:stationParts});
   continue;
  }
  const dimensions=d.name==='枋寮'?{length:2.15,width:.64}:{length:1.72,width:.53};
  const displayPin=illustrativeArt&&d.name==='內獅'?(hillside.pointAt(d.point[1])??d.point):d.point;
  const fit=stationPlatformLayout(displayPin,railwayPoints,routes.slice(1),p=>landAt(...p)==='main',dimensions);
  if(fit)clearPlatforms.push({name:d.name,...fit});
 }
 host.dataset.clearStationPlatforms=clearPlatforms.map(d=>d.name).join(',');
 // Defer dry beach surface until the terrain support function is ready.
 // An exact official point is intentionally not rendered as an invented port.
 const marketPoint=geo(...HUAQIAO_MARKET.at),marketCenter=waterfrontArt.marketCenter??marketPoint;
 const marketCanvas=document.createElement('canvas');marketCanvas.width=384;marketCanvas.height=112;
 const ink=marketCanvas.getContext('2d');ink.fillStyle='#fff0ce';ink.fillRect(0,0,384,112);ink.strokeStyle='#9d5942';ink.lineWidth=7;ink.strokeRect(4,4,376,104);
 ink.fillStyle='#314b40';ink.textAlign='center';ink.textBaseline='middle';ink.font='bold 44px system-ui,sans-serif';ink.fillText('華僑市場',192,39);ink.font='24px system-ui,sans-serif';ink.fillText('官方位置・來源縮景',192,83);
 const marketLabel=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(marketCanvas),depthWrite:false}));
 marketLabel.position.set(marketPoint[0],.55,marketPoint[1]);marketLabel.scale.set(1.05,.30625,1);sc.add(marketLabel);
 const marketPin=new T.Mesh(new T.CylinderGeometry(.023,.023,.26,8),mat('#9d5942'));marketPin.position.set(marketPoint[0],.13,marketPoint[1]);sc.add(marketPin);
 host.dataset.marketReference='120.44256,22.467916';
 // Keep the official reference immutable. Fit the actual model only after natural ground and road masks exist.
 const tower=modelSights.find(d=>d.model==='eluanbi');
 const towerAnchor=geo(...ELUANBI_REFERENCE.at),padSamples=[[-1,-1],[-1,1],[1,-1],[1,1],[0,0]];
 let towerPos=null,towerScale=1,towerTarget=null,modelOnGround=false,parkPath=[],birdPos=null,capeBird=null;
 let towerPlacement={placed:false,anchor:towerAnchor,point:towerAnchor,offset:0,reason:'not-evaluated',mode:'source-reference-only'},towerWorldReceipt=null;
 // Source-anchored ceremonial gate is built after terrain and water/route masks exist.
 const gateway=modelSights.find(d=>d.model==='donggang-gate');
 let gateGround=false,gatePos=null,gateTarget=null,gatePlacement={placed:false,reason:'not-evaluated'};
 function makeDonglongGate(plan){
   const g=new T.Group();g.name='東隆宮黃金牌樓（來源點位、造型示意）';g.position.set(plan.point[0],plan.y,plan.point[1]);g.scale.setScalar(plan.scale*.65);/* V5.96 proportion pass */sc.add(g);
   const add=(geometry,x,y,z,col)=>{const m=new T.Mesh(geometry,mat(col));m.position.set(x,y,z);g.add(m);return m;};
   add(new T.BoxGeometry(3.6,.12,2.42),0,.06,0,'#bb9671');
   for(const px of [-1.49,-.66,.66,1.49]){
    add(new T.BoxGeometry(.31,.22,.39),px,.22,0,'#d0aa79');
    add(new T.CylinderGeometry(.095,.125,1.80,12),px,1.185,0,'#a14f2f');
    add(new T.BoxGeometry(.27,.13,.31),px,2.10,0,'#d6a448');
   }
   for(const [px,w,y] of [[0,1.98,2.55],[-1.19,1.25,2.21],[1.19,1.25,2.21]]){
    add(new T.BoxGeometry(w,.16,.67),px,y-.17,0,'#a7552f');
    const roof=add(new T.CylinderGeometry(.48,.48,w,3),px,y+.06,0,'#dda94a');roof.rotation.z=Math.PI/2;roof.rotation.x=Math.PI/2;roof.scale.set(1,.98,.80);
    add(new T.BoxGeometry(w+.09,.075,.74),px,y-.09,0,'#9f7334');
    for(const side of [-1,1]){
     const eave=add(new T.BoxGeometry(.32,.07,.35),px+side*(w/2-.035),y+.15,0,'#f4cd71');eave.rotation.z=side*.53;
    }
   }
   add(new T.BoxGeometry(.83,.24,.068),0,2.10,.351,'#664139');
   add(new T.BoxGeometry(.64,.07,.074),0,2.11,.387,'#edbe62');

   const buffer={positions:[],indices:[]};appendSkirt(buffer,plan.foundation);mountSkirts(sc,buffer,new T.MeshStandardMaterial({color:'#bb9671',roughness:.94,side:T.DoubleSide}),'東隆宮牌樓原位地基');
   return g;
 }
 // Two unoccupied courtyard miniatures, inspired by Qingdao Street's tile and brick palette.
 const village=modelSights.find(d=>d.model==='victory-village');
 let villagePos=null,villageRoadRadius=null;
 if(village){
  findVillage:for(let rad=0;rad<=6.5;rad+=.26)for(let k=0;k<24;k++){
   const a=k*Math.PI/12,p=[village.point[0]+rad*Math.cos(a),village.point[1]+rad*Math.sin(a)];
   if(!hasClearFootprint(p,3.65,routes)||!padSamples.every(([x,z])=>townAt(p[0]+x*3.2,p[1]+z*2.2)==='T01'))continue;
   villagePos=p;break findVillage;
  }
  if(villagePos){
   village.point=villagePos;
   const block=villageModel(T,mat,villagePos);
   sc.add(block);
   staticRender.addRoots('victory-village',[block]);
   // Enclose the complete rendered base, roofs and fences, plus walking space.
   const {min,max}=new T.Box3().setFromObject(block,true);
   villageRoadRadius=Math.hypot(Math.max(max.x-villagePos[0],villagePos[0]-min.x),Math.max(max.z-villagePos[1],villagePos[1]-min.z))+.12;
   host.dataset.villageRoadFit=JSON.stringify({point:villagePos,radius:villageRoadRadius});
  }
 }
 host.dataset.victoryVillage=String(Boolean(villagePos));
 const clearVillage=(x,z)=>outsideVillage(x,z,villagePos);
 const yanpuFerryPoints=[[120.43733,22.47047],[120.419,22.459],[120.400,22.420],[120.398,22.368],[120.396,22.350],[120.395,22.335],[120.37396,22.33444]].map(a=>geo(...a));
 const protection=[...routes,{points:modelFerry,halfWidth:1.8,buffer:1},{points:yanpuFerryPoints,halfWidth:1.8,buffer:1}];
 let candidate=null;
 // Mainland surface follows the same accepted triangles for rendering and walking.
 {
  const ridgeProtection=[...protection,...creekModel.channels.map(c=>({points:c.route.points,halfWidth:c.id==='river'?.22:.11,buffer:.22}))];
  const northernBound=geo(0,21.87)[1],easternBound=geo(120.62,0)[0];
  // Same projected main-island outline as the read-only background. A
  // z-band index avoids a full island polygon pass at every elevation sample.
  const contextBands=new Map(), bandSize=2;
  for(const coords of nearbyMainland){
   const ring=coords.map(p=>geo(...p));
   for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [a,b]=ring[i],[c,d]=ring[j];
    if(b===d||Math.max(a,c)<easternBound||Math.min(b,d)>northernBound)continue;
    for(let k=Math.floor(Math.min(b,d)/bandSize);k<=Math.floor(Math.min(northernBound,Math.max(b,d))/bandSize);k++){
     if(!contextBands.has(k))contextBands.set(k,[]);
     contextBands.get(k).push([a,b,c,d]);
    }
   }
  }
  const withinTaiwan=(x,z)=>{
   if(x<easternBound||z>northernBound)return false;
   let inside=false;
   for(const [a,b,c,d] of contextBands.get(Math.floor(z/bandSize))??[]){
    if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)inside=!inside;
   }
   return inside?T.MathUtils.smoothstep(x,easternBound,easternBound+10):0;
  };
  const gangkouReserve=waterCorridor(makeGangkouRiver(geo).profile(.20).map(p=>[...p.p,p.width+.07]));
  candidate=pilotSurface(geo,landAt,ridgeProtection,(x,z)=>Boolean(donggangMid.sample(x,z))||gangkouReserve(x,z),withinTaiwan,{hengchunField:hengchunDsm.sample});
  const geometry=new T.BufferGeometry(),rgba=new Float32Array(candidate.verts.length/3*4);
  geometry.setAttribute('position',new T.BufferAttribute(candidate.verts,3));
  geometry.setIndex(new T.BufferAttribute(candidate.faces,1));geometry.computeVertexNormals();
  const low=new T.Color('#a9b878'),shoulder=new T.Color('#739551'),canopy=new T.Color('#305f47'),upper=new T.Color('#5f7562'),col=new T.Color(),distanceTone=new T.Color('#819779');
  const normals=geometry.getAttribute('normal').array;
  for(const [at,l,r,w] of candidate.normalSeam??[]){
   const x=T.MathUtils.lerp(normals[l*3],normals[r*3],w);
   const y=T.MathUtils.lerp(normals[l*3+1],normals[r*3+1],w);
   const z=T.MathUtils.lerp(normals[l*3+2],normals[r*3+2],w),n=Math.hypot(x,y,z);
   if(n>.1)normals.set([x/n,y/n,z/n],at*3);
  }
  for(let i=0;i<candidate.verts.length;i+=3){
   const [x,y,z]=candidate.verts.subarray(i,i+3);
   // Broad, feathered canopy patches (art, not land-cover data).
   const patch=.50+.24*Math.sin(x*.17+z*.15+Math.cos(z*.14))+.19*Math.sin(z*.27-Math.cos(x*.21));
   const slope=T.MathUtils.clamp((1-normals[i+1])*9,0,1);
   col.copy(low).lerp(shoulder,T.MathUtils.smoothstep(y,.06,1.25)*(.61+.20*patch));
   col.lerp(canopy,T.MathUtils.smoothstep(y,.26,2.15)*(.28+.50*patch+.13*slope));
   const fade=candidate.opacity[i/3];
   col.lerp(upper,T.MathUtils.smoothstep(y,4.8,11.5)*.56).lerp(distanceTone,1-fade).toArray(rgba,i/3*4);
   rgba[i/3*4+3]=fade;
  }
  geometry.setAttribute('color',new T.BufferAttribute(rgba,4));
  finish.relief.alphaHash=true;
  const mesh=new T.Mesh(geometry,finish.relief);mesh.receiveShadow=true;sc.add(mesh);
  host.dataset.mainlandRidgeTriangles=String(candidate.faces.length/3);
  host.dataset.reliefSeamRevision='v536-retained-coarse-edge-hengchun';
  host.dataset.hengchunDsm=JSON.stringify({source:'Copernicus GLO-30 DSM',sha256:hengchunDsm.source.sha256,cells:hengchunDsm.values.length,faces:candidate.hengchunFaces,mode:'surface-height-not-DTM'});
  host.dataset.southRegionalTriangles=String(candidate.regionalFaces??0);
 host.dataset.dawuRegionalTriangles=String(candidate.dawuFaces??0);
 host.dataset.linbianRegionalTriangles=String(candidate.linbianFaces??0);
 }

 const coastRoadDist=(x,z)=>distanceToRoute([x,z],coastOriginal);
 const fillBed=(x,z)=>illustrativeArt?hillside.terrainUnder(x,z,coastRoadDist)*T.MathUtils.smoothstep(creekModel.distanceTo([x,z]),.16,.44):0;
 const southLand=southFoothillSurface(geo,landAt,protection,candidate?.regionalOwns);
 const terrain=makeTaiwuSurface(geo,landAt,protection);
 const preRelief=(x,z)=>Math.max(terrain.heightAt(x,z),southLand.heightAt(x,z),fillBed(x,z),groundBridgeRise(x,z),bayLand.deckY(x,z),waterfront.bridgeY(x,z),candidate?candidate.heightAt(x,z):0);
 const landPilot=fangshanPortal?makeFangshanRelief(geo,(x,z)=>landAt(x,z)==='main',preRelief,fangshanPortal,[
  ...protection.slice(1),{points:rail.points.slice(0,portalIndex+1),exposedApproach:true,halfWidth:.82,buffer:.45} 
 ]):null;
 let apronHeight=()=>0;
 const heightAt=(x,z)=>Math.max(preRelief(x,z),apronHeight(x,z));
 {
  // Piers under the two river road bridges (art only).
  const geom=new T.CylinderGeometry(.028,.034,1,8),mat=new T.MeshStandardMaterial({color:'#a49f8f',roughness:.9}),list=[];
  for(const span of [LINBIAN_ROAD_BRIDGE,DONGGANG_PROVINCE1_BRIDGE]){
   const a=span[0],b=span.at(-1),L=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,n=Math.max(2,Math.round(L/.42));
   for(let k=1;k<n;k++){const t=k/n,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t,top=.44,base=heightAt(x,z)-.02;if(!(top-base>.08))continue;for(const side of [-1,1])list.push([x-uz*.13*side,z+ux*.13*side,base,top]);}
  }
  if(list.length){const m=new T.InstancedMesh(geom,mat,list.length),o=new T.Object3D();list.forEach(([x,z,b0,t0],k)=>{o.position.set(x,(b0+t0)/2,z);o.scale.set(1,t0-b0,1);o.updateMatrix();m.setMatrixAt(k,o.matrix);});m.name='河川道路橋墩（美術示意）';m.castShadow=true;m.receiveShadow=true;sc.add(m);}
  host.dataset.riverRoadBridgePiers=String(list.length);
 }
 if(landPilot?.faces.length){
  // A single near-portal surface samples the existing broad terrain at
  // its edges. Do not draw the second sampled mountain patch as a cap.
  apronHeight=fangshanPortal.fittedShoulders(preRelief,landPilot.heightAt,finish.relief);
  host.dataset.fangshanLandTriangles=String(apronHeight.triangles??0);
  host.dataset.fangshanMeshSupport=JSON.stringify(apronHeight.receipt??null);
 }
 const beachRoadClear=makeRouteClearance([{points:railwayPoints,halfWidth:TRANSPORT_STYLE.railDeckFull/2,buffer:.035},...roads.map((r,i)=>({points:finishedRoads[i],halfWidth:TRANSPORT_STYLE.roadFull/2,buffer:.035})),{points:dryTail,halfWidth:TRANSPORT_STYLE.roadFull/2,buffer:.035}]);
 const beachCounts=mountCountyBeaches(sc,modelBeaches.filter(b=>b.name!=='墾丁南灣'),landAt,p=>hasClearFootprint(p,.03,routes),heightAt);
 const nanwan=mountNanwanShore(sc,drySurvey,geo,surveyLand,p=>beachRoadClear(p),heightAt);
 beachCounts['墾丁南灣']=nanwan.sections;host.dataset.fittedBeachSections=JSON.stringify(beachCounts);host.dataset.nanwanMainShore=JSON.stringify(nanwan);
 if(southLand.faces.length){
  const geoSouth=new T.BufferGeometry();
  geoSouth.setAttribute('position',new T.BufferAttribute(southLand.vertices,3));
  geoSouth.setIndex(new T.BufferAttribute(southLand.faces,1));geoSouth.computeVertexNormals();
  const rgb=new Float32Array(southLand.vertices.length),tint=new T.Color(),foot=new T.Color('#9db87d'),mid=new T.Color('#739865'),ridge=new T.Color('#567963');
  for(let i=0;i<rgb.length;i+=3){
   const [x,y,z]=southLand.vertices.subarray(i,i+3),patch=.5+.5*Math.sin(.71*x+.24*z+Math.cos(z*.93));
   tint.copy(foot).lerp(mid,T.MathUtils.smoothstep(y,.10,1.4)*(.67+.26*patch)).lerp(ridge,T.MathUtils.smoothstep(y,.9,3.0)*.56).toArray(rgb,i);
  }
  geoSouth.setAttribute('color',new T.BufferAttribute(rgb,3));
  const hills=new T.Mesh(geoSouth,finish.relief);hills.name='加祿與內獅山坡';hills.receiveShadow=true;sc.add(hills);
 }
 // Fine cut-and-fill strip joins the checked hillside without interpolating
 // elevation across the coastal road. Terrain and walking share the same rule.
 {
  const vertices=[],colors=[],faces=[],tint=new T.Color(),low=new T.Color('#acb77e'),green=new T.Color('#849f67');
  const cols=43,rows=Math.ceil((hillside.south-hillside.north)/.17)+1;
  for(let i=0;i<rows;i++){
   const z=T.MathUtils.lerp(hillside.north,hillside.south,i/(rows-1));
   const c=hillside.pointAt(z);
   for(let j=0;j<cols;j++){
    const x=(c?.[0]??0)+T.MathUtils.lerp(-2.28,7.37,j/(cols-1));
    const h=fillBed(x,z);
    vertices.push(x,h,z);
    tint.copy(low).lerp(green,T.MathUtils.smoothstep(h,.025,.43)*(.76+.17*Math.sin(.61*z+.25*x)));
    colors.push(tint.r,tint.g,tint.b);
    if(i&&j){
     const a=i*cols+j,b=a-cols;
     if(vertices[a*3+1]+vertices[(a-1)*3+1]+vertices[b*3+1]+vertices[(b-1)*3+1]>.009)faces.push(b-1,a-1,b,b,a-1,a);
    }
   }
  }
  const geoBed=new T.BufferGeometry();
  geoBed.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geoBed.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geoBed.setIndex(faces);geoBed.computeVertexNormals();
  const bed=new T.Mesh(geoBed,finish.relief);bed.name='加祿至內獅山腰連續路基';bed.receiveShadow=true;sc.add(bed);
  host.dataset.hillsideBedTriangles=String(faces.length/3);
 }
 host.dataset.southFoothillMax=southLand.max.toFixed(2);
 host.dataset.southFoothillTriangles=String(southLand.faces.length/3);
 let neishiDetail=null,nanwanDetail=null;const detailName='南勢湖溪河口',nanwanName='南灣沙灘與海灣';
 const creekView=mountNeishiCreek(sc,creekModel,(x,z)=>townAt(x,z)!==null,(x,z)=>Math.max(southLand.heightAt(x,z),terrain.heightAt(x,z),fillBed(x,z)));
 host.dataset.neishiCreekBranches=String(creekView.branches);
 host.dataset.neishiCreekSamples=String(creekView.points);
 if(neishiBridge.active){const [x,z]=neishiBridge.point;const surface=Math.max(southLand.heightAt(x,z),terrain.heightAt(x,z),fillBed(x,z))+.039;host.dataset.neishiNominalWaterClearance=String(neishiBridge.rise-.0505-surface);}

 // Leave conservative relief gaps along the published bridge cross-sections at
 // the named river systems. Bridge latitudes bound an artistic reserve, not
 // coordinates or widths of river mouths; the existing river models stay intact.
 const westMouths=[
  {at:geo(120.6085,22.34313),radius:3.15},
  {at:geo(120.63785,22.30895),radius:2.20},
  {at:geo(120.654,22.25550),radius:3.25},
 ];
 const westShore=addSouthwestShore(sc,mainlandShore,mapToWorld,{mouths:westMouths,mobile:mobileArt});
 host.dataset.westShoreSections=String(westShore.sections);
 host.dataset.westShoreTriangles=String(westShore.triangles);
 host.dataset.westShoreFoldedFaces=String(westShore.foldedFaces);
 host.dataset.westShoreNarrowed=String(westShore.narrowed);
 host.dataset.westShoreSurf=String(westShore.fronts);
 host.dataset.westShorePebbles=String(westShore.stones);
 const eastShore=addJialeshuiShore(sc,COUNTY_SHORES[0],mapToWorld,geo(120.846075,21.987575),(x,z)=>landAt(x,z)==='main',mobileArt);
 host.dataset.jialeshuiLedgeTriangles=String(eastShore.triangles);
 host.dataset.jialeshuiLedgeSurf=String(eastShore.fronts);host.dataset.surfArtAudit=JSON.stringify({west:westShore.surfAudit,east:eastShore.surfAudit});
 // Use the natural relief, never the drivable bridge deck, as the
 // river elevation. Leave the existing road and rail geometry untouched.
 const hydroGround=(x,z)=>Math.max(terrain.heightAt(x,z),southLand.heightAt(x,z),candidate?.heightAt(x,z)??0);
 host.dataset.fangshanMouth=JSON.stringify(mountFangshanMouth(sc,mouth596,hydroGround));
 const linbianRiver=mountLinbianRiver(sc,linbianWaterModel,landAt,hydroGround);
 host.dataset.linbianContinuousSections=String(linbianRiver.count);
 const laisheModel=makeLaisheRiver(geo,linbianWaterModel);
 const laishe=mountLinbianRiver(sc,laisheModel,landAt,hydroGround,{inland:true,name:'林邊溪｜來社溪支流'});host.dataset.laisheSections=String(laishe.count);host.dataset.linbianFlowProfile='natural-terrain';
 const gangkou=addGangkouRiver(sc,geo,landAt,hydroGround,{mobile:mobileArt,shoreAt:(x,z)=>surveyLand(x,z)==='main',clear:p=>hasClearFootprint(p,.05,routes)});
 if(gangkou.mouthRing.length){const clipMouth=waterfrontMask([gangkou.mouthRing],'gk',512);for(const m of [finish.plain,finish.relief,hinterland.material,...mainlandBaseMaterials])clipMouth(m);}
 host.dataset.gangkouEstuary=JSON.stringify(gangkou.estuary);host.dataset.shoreBaseRevision='source-outline-no-seaward-bevel';
 host.dataset.gangkouRiverSamples=String(gangkou.samples);
 host.dataset.riverTopology=JSON.stringify({linbian:linbianRiver.topology,laishe:laishe.topology,gangkou:gangkou.topology});


 const fangliao=fangliaoFrontage(clearPlatforms.find(d=>d.name==='枋寮'),routes,p=>townAt(...p)==='T16'&&landAt(...p)==='main',heightAt);
 // Natural support is deliberately distinct from elevated track/road/bridge deck.
 // County raster identifies town ownership; it is not a physical support
 // mesh. Recover only raster seams inside the rendered dissolved mainland,
 // never in an explicit river, harbour or bay mask. The base mesh top is -.005.
 const dryPhysicalMain=(x,z)=>{
  if(gaoping.inWater(x,z)||bayLand.water(x,z)||waterfront.water(x,z)||harbor.water(x,z)||donggangMid.sample(x,z,.01))return null;
  if(landAt(x,z)==='main')return 'main';
  return !townAt(x,z)&&surveyLand(x,z)==='main'?'main':null;
 };
 const stationLand=dryPhysicalMain;
 const stationGround=(x,z)=>{const h=Math.max(hydroGround(x,z),fillBed(x,z),apronHeight(x,z));return !townAt(x,z)&&dryPhysicalMain(x,z)==='main'&&Math.abs(h)<1e-8?-.005:h;};
 const stationRoadEnvelope=routeFootprintIndex([...finishedRoads.map((points,i)=>({points,halfWidth:TRANSPORT_STYLE.roadFull/2,buffer:.008,kind:'road',name:roads[i]?.name??'main-road'})),{points:dryTail,halfWidth:TRANSPORT_STYLE.roadFull/2,buffer:.008,kind:'road',name:'dry-tail'}]);
 const stationTransport=[...stationRoadEnvelope,...built.railEnvelope];
 // Source-anchored lighthouse, with original tower silhouette and real model plinth.
 // Use physical dry terrain rather than a bridge height or an arbitrary nearby point.
 const capeTransport=[...stationTransport,...routeFootprintIndex(PRIMARY_ROAD_SOURCE.flatMap(s=>s.parts.map(p=>({points:p.map(q=>geo(...q)),halfWidth:.087,buffer:.025,kind:'source-road',name:s.name}))))];
 towerPlacement=planLighthouseAtAnchor(towerAnchor,{groundAt:stationGround,landAt:dryPhysicalMain,townAt,footprintCheck:ring=>footprintConflict(ring,capeTransport),cover:exactCellCover,skirt:foundationSkirt});
 if(towerPlacement.placed){towerPos=towerPlacement.point;towerScale=towerPlacement.scale;}
 if(towerPos){
  const g=new T.Group();g.name='eluanbi-source-tower';g.position.set(towerPos[0],towerPlacement.y,towerPos[1]);g.scale.setScalar(towerScale);sc.add(g);towerTarget=g;
  const add=(geometry,y,col,z=0)=>{const m=new T.Mesh(geometry,mat(col));m.position.set(0,y,z);g.add(m);return m;};
  const plinth=add(new T.BoxGeometry(3.1,.22,3.1),.11,'#c8c2a6');
  add(new T.CylinderGeometry(.94,1.08,.43,32),.435,'#f5edda');
  add(new T.CylinderGeometry(.68,.87,3.45,32),2.36,'#fff8e8');
  add(new T.BoxGeometry(.43,.66,.12),.99,'#395f63',.765);
  add(new T.BoxGeometry(.20,.48,.10),2.95,'#426365',.693);
  add(new T.CylinderGeometry(1.03,1.03,.16,32),4.20,'#465d58');
  add(new T.CylinderGeometry(.56,.56,.73,12),4.62,'#86ada4');
  for(let i=0;i<8;i++){
   const angle=i*Math.PI/4;
   const m=new T.Mesh(new T.BoxGeometry(.09,.76,.09),mat('#3f5652'));
   m.position.set(.55*Math.cos(angle),4.62,.55*Math.sin(angle));g.add(m);
  }
  add(new T.ConeGeometry(.79,.36,24),5.135,'#3f5652');
  add(new T.SphereGeometry(.075,10,6),5.36,'#bb8847');
  plinth.geometry.computeBoundingBox();plinth.updateWorldMatrix(true,false);const {min,max}=plinth.geometry.boundingBox;
  const corners=y=>[[min.x,min.z],[max.x,min.z],[max.x,max.z],[min.x,max.z]].map(([x,z])=>plinth.localToWorld(new T.Vector3(x,y,z)).toArray());
  towerWorldReceipt=inspectLighthousePlinth(towerPlacement,corners(min.y),corners(max.y),{groundAt:stationGround,landAt:dryPhysicalMain,townAt,footprintCheck:ring=>footprintConflict(ring,capeTransport),cover:exactCellCover});
  if(towerWorldReceipt.ok){
   const buffer={positions:[],indices:[]};appendSkirt(buffer,towerPlacement.foundation);const skirtName='鵝鑾鼻燈塔原位地基';mountSkirts(sc,buffer,new T.MeshStandardMaterial({color:'#c8c2a6',roughness:.94,side:T.DoubleSide}),skirtName);
   const actualSkirt=sc.getObjectByName(skirtName),actualTriangles=(actualSkirt?.geometry.index?.count??0)/3,expectedTriangles=buffer.indices.length/3;
   const actualVertices=actualSkirt?.geometry.attributes.position?.count??0,expectedVertices=buffer.positions.length/3;
   Object.assign(towerWorldReceipt,{skirtTriangles:actualTriangles,expectedSkirtTriangles:expectedTriangles,skirtVertices:actualVertices,expectedSkirtVertices:expectedVertices});
   if(actualTriangles!==expectedTriangles||actualVertices!==expectedVertices){towerWorldReceipt.ok=false;towerWorldReceipt.reason='actual-skirt-geometry-missing';actualSkirt?.removeFromParent();}
  }
  if(towerWorldReceipt.ok)modelOnGround=true;
  else{g.removeFromParent();towerTarget=null;towerPos=null;towerScale=1;const {foundation,...failedPlan}=towerPlacement;towerPlacement={...failedPlan,placed:false,mode:'source-reference-only',reason:towerWorldReceipt.reason};}
 }

 // Retain the old illustrative game trail only when its entire new strip can rest on dry natural ground.
 // This is never a mapped road or a claim of an actual park path.
 const trailStart=dryEnd.at(-1)?.[1],trailRange=2.55*Math.sqrt(towerScale);
 if(trailStart&&modelOnGround){
  for(let i=0;i<20;i++){
   const a=i*Math.PI/10,end=[towerPos[0]+Math.cos(a)*trailRange,towerPos[1]+Math.sin(a)*trailRange];
   const path=groundedFootpath(trailStart,end,(x,z)=>Math.hypot(x-towerPos[0],z-towerPos[1])<2.08*towerScale?null:townAt(x,z)==='T04'&&dryPhysicalMain(x,z)==='main'?'main':null);
   if(path.length&&(!parkPath.length||measureRoute(path).length<measureRoute(parkPath).length))parkPath=path;
  }
 }
 if(parkPath.length>1){
  const dense=[parkPath[0]],positions=[],indices=[];
  for(let i=1;i<parkPath.length;i++){const a=parkPath[i-1],b=parkPath[i],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.06));for(let k=1;k<=n;k++)dense.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n]);}
  let valid=true;
  for(let i=0;i<dense.length;i++){const p=dense[i],a=dense[Math.max(0,i-1)],b=dense[Math.min(dense.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);if(!(len>1e-8)){valid=false;break;}for(const w of [-.31,0,.31]){const x=p[0]-w*dz/len,z=p[1]+w*dx/len,h=stationGround(x,z);if(dryPhysicalMain(x,z)!=='main'||townAt(x,z)!=='T04'||!Number.isFinite(h)){valid=false;break;}positions.push(x,h+.025,z);}if(!valid)break;if(i){const k=(i-1)*3;for(let j=0;j<2;j++)indices.push(k+j,k+j+3,k+j+1,k+j+1,k+j+3,k+j+4);}}
  if(valid&&indices.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();const trail=new T.Mesh(g,new T.MeshStandardMaterial({color:'#d6c99e',roughness:.96,side:T.DoubleSide}));trail.name='鵝鑾鼻遊戲示意步道（非實地路線）';trail.receiveShadow=true;sc.add(trail);const route={points:parkPath,halfWidth:.33,buffer:.3};routes.push(route);protection.push(route);}
  else parkPath=[];
 }
 host.dataset.capeFootpath=String(parkPath.length);
 host.dataset.capeLandmarkScale=towerPos?towerScale.toFixed(3):'0';
 if(modelOnGround&&parkPath.length){
  outerBird:for(const radius of [3.65,4.25,5,5.8])for(let k=0;k<24;k++){
   const a=k*Math.PI/12,p=[towerPos[0]+radius*Math.cos(a),towerPos[1]+radius*Math.sin(a)],y=stationGround(...p);
   if(Number.isFinite(y)&&[[0,0],[-.55,0],[.55,0],[0,-.55],[0,.55]].every(([dx,dz])=>townAt(p[0]+dx,p[1]+dz)==='T04'&&dryPhysicalMain(p[0]+dx,p[1]+dz)==='main')&&hasClearFootprint(p,.73,routes)){birdPos=p;capeBird=placeCapeBird(sc,p,y);break outerBird;}
  }
 }
 host.dataset.capeResidentBird=String(Boolean(capeBird));host.dataset.lighthouse=String(modelOnGround);
 const {foundation:towerFoundation,...towerEvidence}=towerPlacement;
 host.dataset.lighthousePlacement=JSON.stringify({...towerEvidence,reference:ELUANBI_REFERENCE,modelGrounded:modelOnGround,worldReceipt:towerWorldReceipt,trailMode:parkPath.length?'illustrative-terrain-strip':'unplaced'});

 const fittedRailPiers=staticRender.capture('rail-piers',()=>mountRailPierSupports(sc,built.pierCandidates,(x,z)=>gaoping.inWater(x,z)?{kind:'waterline',y:gaoping.surface(z)}:stationLand(x,z)==='main'?{kind:'ground',y:stationGround(x,z)}:null));
 host.dataset.railPierSupport=JSON.stringify(fittedRailPiers);host.dataset.linbianPiers=String(fittedRailPiers.linbianPiers);host.dataset.pingtungPiers=String(fittedRailPiers.otherPiers);
 const stationBuffer={positions:[],indices:[]},stationReceipts=[];
 const recordStationPad=(p,existing=false)=>{
  const fit=planStationPad(p,{groundAt:stationGround,landAt:stationLand,clear:()=>true,cover:exactCellCover,skirt:foundationSkirt,footprintCheck:p=>footprintConflict(p.ring,stationTransport,{top:p.top,allowElevated:p.kind==='ground-foyer'})});
  const {foundation,...evidence}=fit;const installed=fit.status==='skirt-fitted'&&!!foundation&&!existing;
  if(installed)appendSkirt(stationBuffer,foundation);
  stationReceipts.push({name:p?.name??'unknown',kind:p?.kind??'unknown',point:p?.point??null,padBottom:p?.bottom??null,padTop:p?.top??null,...evidence,installed,existingFoundation:existing});
  return fit;
 };
 const frontageSpec=fangliaoFoundationSpec(fangliao);
 const recordFrontage=()=>{
  if(!frontageSpec){stationReceipts.push({name:'枋寮',kind:'frontage-foundation',status:'unresolved',reason:'frontage-model-or-base-unavailable',installed:false});return;}
  recordStationPad(frontageSpec.pad);
  Object.assign(stationReceipts.at(-1),{footprintMode:'actual-model-plaza-box-v578',modelOrigin:frontageSpec.origin,modelDimensions:frontageSpec.dimensions,onPlatform:frontageSpec.onPlatform});
 };
 for(const p of [...northStation.supportPads,...linbianScene.supportPads])recordStationPad(p);
 for(const name of LEGACY_PLATFORM_NAMES)if(!clearPlatforms.some(d=>d.name===name))stationReceipts.push({name,kind:'side-platform',status:'unresolved',reason:'platform-layout-not-placed',installed:false});
 for(const d of clearPlatforms){
  if(d.parts){
   const receipts=[];
   for(const part of d.parts){
    const {kind,ring,point,id,version,shift}=part;
    const bottom=Math.max(...[point,...ring].map(q=>stationGround(...q)));
    const top=bottom+(kind==='building'?.034:.014);
    const fit=recordStationPad({name:d.name,kind:part.name,point,ring,bottom,top});
    const placed=fit.status!=='unresolved';
    receipts.push({id,version,kind,shift,placed,bottom,vertices:ring.length});
    if(!placed)continue;
    const shape=new T.Shape(ring.map(([x,z])=>new T.Vector2(x,-z)));
    function layer(y,depth,color){
     const mesh=new T.Mesh(new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false}),new T.MeshStandardMaterial({color,roughness:.86}));
     mesh.rotation.x=-Math.PI/2;mesh.position.y=y;mesh.name=part.name+'（高度及側移示意）';sc.add(mesh);
    }
    // Visual height only: source outlines at map scale are a few pixels wide, so
    // the drawn body is taller than the checked pad (pad evidence is unchanged).
    // V5.96 manual (mobile close-up check): the standard station kit drawn by
    // addStationTag already has the platform, shelter and house; drawing these
    // map-scale outlines as well doubled every platform and house (loose thin
    // strips beside the kit). They stay as checked pads only.
    void layer;
   }
   if(receipts.some(r=>r.placed)){
    let best=null;for(let k=1;k<railwayPoints.length;k++){const A=railwayPoints[k-1],B=railwayPoints[k],dx=B[0]-A[0],dz=B[1]-A[1],L=dx*dx+dz*dz;if(!(L>0))continue;const t=Math.max(0,Math.min(1,((d.position[0]-A[0])*dx+(d.position[1]-A[1])*dz)/L)),q=[A[0]+dx*t,A[1]+dz*t],dist=Math.hypot(q[0]-d.position[0],q[1]-d.position[1]);if(!best||dist<best.dist)best={dist,q,heading:Math.atan2(dx,dz),cross:(d.position[0]-q[0])*dz-(d.position[1]-q[1])*dx};}
    // Kit centred on the track with the house on the side of the source outline.
    const tag=addStationTag(sc,d.name,best?best.q:d.position,Math.max(0,stationGround(...(best?best.q:d.position))),best?.heading,best&&best.cross<0?1:-1);
    // V5.96 manual: frame the close view on the drawn kit, not the hidden outline centroid.
    if(tag?.userData.focus)d.focus=tag.userData.focus;
    // V5.96 hourly (U76): track centre/heading/house side for the station approach link (not serialized).
    if(best&&tag?.userData.focus)Object.defineProperty(d,'track',{value:{q:best.q,heading:best.heading,side:best.cross<0?1:-1},enumerable:false});
   }
   if(d.name==='枋山')host.dataset.fangshanModels=JSON.stringify(receipts);
   else {const m={name:d.name,parts:receipts,point:d.focus??d.position,sourcePoint:d.position,span:2*d.radius,normal:d.normal};if(d.track)Object.defineProperty(m,'track',{value:d.track,enumerable:false});stationModels.push(m);}
   continue;
  }
  if(d.name==='枋寮'&&fangliao?.onPlatform){recordFrontage();continue;}
  const base=Math.max(heightAt(...d.position),illustrativeArt?hillside.grade(...d.anchor):0);
  const footing=d.name==='內獅'?fitCountyPlatform(d,heightAt,base):null,top=footing?.top??base;
  // Keep previous platform level and the pre-existing Neishi apron, never
  // lift a platform away from the rail or duplicate the foundation mesh.
  recordStationPad(stationPad({name:d.name,kind:'side-platform',origin:d.position,heading:d.heading,width:d.width,length:d.length,bottom:top,top:top+.15}),Boolean(footing));
  // V5.96 hourly: the pad keeps the clearance-fitted spot; the drawn platform
  // (now .3 wide) is led across to the track so it no longer stands apart.
  const across=d.across&&d.anchor?(d.position[0]-d.anchor[0])*d.across[0]+(d.position[1]-d.anchor[1])*d.across[1]:0;
  const hug=across?Math.sign(across)*(Math.min(d.width,.3)/2+.07)-across:0;
  const drawn=hug?{...d,position:[d.position[0]+d.across[0]*hug,d.position[1]+d.across[1]*hug]}:d;
  // V5.96 hourly: hug the drawn (smoothed) track section and turn to its local
  // tangent; the source heading followed the raw polyline, so one end of the
  // platform stood off the curve (內獅).
  const onTrack=(()=>{if(!hug||!d.anchor)return drawn;const at=v=>{const q=combined.section(Math.max(0,Math.min(rail.length,v)));return q?[q.x,q.z]:null;};let s0=-1,bd=Infinity;for(let v=0;v<=rail.length;v+=.05){const q=at(v);if(!q)continue;const e=Math.hypot(q[0]-d.anchor[0],q[1]-d.anchor[1]);if(e<bd){bd=e;s0=v;}}if(s0<0||bd>.6)return drawn;const q=at(s0),pa=at(s0-.3)??q,pb=at(s0+.3)??q,tx=pb[0]-pa[0],tz=pb[1]-pa[1],tl=Math.hypot(tx,tz);if(!(tl>0))return drawn;const n=[-tz/tl,tx/tl],side=Math.sign((d.position[0]-q[0])*n[0]+(d.position[1]-q[1])*n[1])||1,off=Math.min(d.width,.3)/2+.07;return {...d,position:[q[0]+n[0]*side*off,q[1]+n[1]*side*off],heading:Math.atan2(tx,tz),side};})();
  const drawnTop=hug?Math.max(heightAt(...onTrack.position),illustrativeArt?hillside.grade(...d.anchor):0,footing?top-.05:0):top;
  staticRender.capture('ground-stations',()=>addClearStation(sc,d.name,onTrack,drawnTop,footing?.ring));
  if(footing)host.dataset.neishiFoundation='terrain-fitted';
 }
 host.dataset.stationModels=JSON.stringify(stationModels);
 if(!fangliao?.onPlatform)recordFrontage();
 host.dataset.fangliaoFoundationAudit=JSON.stringify(stationReceipts.find(p=>p.name==='枋寮'&&p.kind==='frontage-foundation'));
 mountSkirts(sc,stationBuffer,new T.MeshStandardMaterial({color:'#b6ac93',roughness:.96,side:T.DoubleSide}),'車站地面支撐與月台原位地基');
 host.dataset.stationGroundAudit=JSON.stringify({mode:'existing-model-pads-natural-support',method:'exact-footprint-transport-and-physical-land-v566',checked:stationReceipts.length,installed:stationReceipts.filter(p=>p.installed).length,unresolved:stationReceipts.filter(p=>p.status==='unresolved').length,entries:stationReceipts,coveragePending:['actual station footprints and engineering elevations','rail bridge piers and elevated platform structural load','Fangliao surveyed footprint and Zhutian heritage support','actual terrain triangle and visual review']});
 host.dataset.fangliaoFrontage=String(Boolean(fangliao));
 if(fangliao){
  // V5.96: drawn at .72 of the frontage fit so it matches the other stations.
  staticRender.capture('fangliao-station',()=>addFangliaoStation(sc,{...fangliao,size:fangliao.size*.56,depthScale:(fangliao.depthScale??fangliao.size)*.56}));
  // V5.96 hourly: the frontage house stood alone on grass beside the line; a
  // low side platform with a slim canopy now runs from the track toward it.
  {
   let best=null;for(let k=1;k<railwayPoints.length;k++){const A=railwayPoints[k-1],B=railwayPoints[k],dx=B[0]-A[0],dz=B[1]-A[1],L=dx*dx+dz*dz;if(!(L>0))continue;const t=Math.max(0,Math.min(1,((fangliao.pos[0]-A[0])*dx+(fangliao.pos[1]-A[1])*dz)/L)),q=[A[0]+dx*t,A[1]+dz*t],dist=Math.hypot(q[0]-fangliao.pos[0],q[1]-fangliao.pos[1]);if(!best||dist<best.dist)best={dist,q,v:[dx/Math.sqrt(L),dz/Math.sqrt(L)]};}
   if(best&&best.dist<2){
    const n=[-best.v[1],best.v[0]],side=Math.sign((fangliao.pos[0]-best.q[0])*n[0]+(fangliao.pos[1]-best.q[1])*n[1])||1;
    const reach=Math.max(.3,Math.min(.62,best.dist-.25)),mid=.07+reach/2;
    // V5.96 hourly: the line curves here, so one straight slab touched the track
    // at one end only and opened a grass gap at the other. The platform is now
    // three short pieces, each set on the local tangent of the line, with the
    // yellow edge line on the track side (it was on the house side).
    // Positions come from the drawn track section (the smoothed line), not the raw polyline.
    const at=d=>{const q=combined.section(Math.max(0,Math.min(rail.length,d)));return q?[q.x,q.z]:null;};
    let s0=0;{let bd=Infinity;for(let d=0;d<=rail.length;d+=.05){const q=at(d);if(!q)continue;const e=Math.hypot(q[0]-best.q[0],q[1]-best.q[1]);if(e<bd){bd=e;s0=d;}}}
    const pg=new T.Group();pg.name='枋寮車站側式月台（美術示意）';
    const pm=c=>new T.MeshStandardMaterial({color:c,roughness:.85}),mats={slab:pm('#cbbea0'),top:pm('#e7dfc6'),edge:pm('#f1d28a'),post:pm('#264c64'),roof:pm('#5f8f9c')};
    const segLen=.37;
    for(const off of [-segLen,0,segLen]){
     const p=at(s0+off)??best.q,pa=at(s0+off-.12)??p,pb2=at(s0+off+.12)??p,dx=pb2[0]-pa[0],dz=pb2[1]-pa[1],dl=Math.hypot(dx,dz)||1,v=[dx/dl,dz/dl],nn=[-v[1],v[0]],sd=Math.sign(nn[0]*n[0]+nn[1]*n[1])||1;
     const c=[p[0]+nn[0]*sd*side*mid,p[1]+nn[1]*sd*side*mid],seg=new T.Group();
     seg.position.set(c[0],Math.max(heightAt(...c),heightAt(...p)),c[1]);seg.rotation.y=Math.atan2(v[0],v[1]);pg.add(seg);
     const house=-side*sd;/* local +x is -nn */
     const pb=(x,y,z,w,h,l,m)=>{const bx=new T.Mesh(new T.BoxGeometry(w,h,l),m);bx.position.set(x,y,z);bx.castShadow=bx.receiveShadow=true;seg.add(bx);};
     const len=segLen+.02;
     pb(0,.05,0,reach,.1,len,mats.slab);pb(0,.104,0,reach*.96,.012,len,mats.top);
     pb(-house*(reach/2-.025),.112,0,.025,.006,len,mats.edge);
     const cx=house*(reach/2-.17);pb(cx,.22,0,.025,.22,.025,mats.post);
     const roof=new T.Mesh(new T.BoxGeometry(.24,.02,len),mats.roof);roof.position.set(cx,.34,0);roof.rotation.z=.05*house;roof.castShadow=true;seg.add(roof);
    }
    staticRender.capture('fangliao-station',()=>sc.add(pg));
    host.dataset.fangliaoSidePlatform=JSON.stringify({gap:+best.dist.toFixed(3),reach:+reach.toFixed(3)});
   }
  }
  host.dataset.fangliaoModelGround=fangliao.top.toFixed(3);
  modelSights.push({point:fangliao.pos,name:FANG_LIAO_STATION.name,model:'fangliao-station-house',description:'藍白直格柵、木色入口、前廣場與棕櫚。枋寮車站是屏東線與南迴線的交會點；畫面為原創縮景，非搭車導航、站內格局或設施現況。',source:FANG_LIAO_STATION.source});
 }else $('#fangliao-station-view').hidden=true;
 if(zhOld){const y=heightAt(zhOld.x,zhOld.z);staticRender.capture('zhutian-heritage',()=>addZhutianHeritage(sc,zhOld,y,zhSection.heading));host.dataset.zhutianHistoricBase=y.toFixed(2);}
 if(terrain.faces.length){
  const geoRelief=new T.BufferGeometry();geoRelief.setAttribute('position',new T.BufferAttribute(terrain.positions,3));geoRelief.setIndex(new T.BufferAttribute(terrain.faces,1));
  const valley=new T.Color('#92ac77'),ridge=new T.Color('#53785f'),sunlit=new T.Color('#a1b487');
  const pigment=new T.Color(),rgb=new Float32Array(terrain.positions.length);
  for(let i=0;i<rgb.length;i+=3){
   const x=terrain.positions[i],y=terrain.positions[i+1],z=terrain.positions[i+2];
   const softFold=.5+.5*Math.sin(x*.37+z*.24+.9*Math.sin(z*.34));
   const rise=T.MathUtils.smoothstep(y,.18,2.4),upper=T.MathUtils.smoothstep(y,1.2,4.8);
   // Warm foothills, layered evergreen slopes: shading only, not a habitat or trail claim.
   pigment.set('#a1bc86').lerp(valley,rise*.73)
    .lerp(ridge,upper*(.55+.26*softFold)).lerp(sunlit,.13*rise*(1-softFold)).toArray(rgb,i);
  }
  geoRelief.setAttribute('color',new T.BufferAttribute(rgb,3));geoRelief.computeVertexNormals();
  const relief=new T.Mesh(geoRelief,finish.relief);sc.add(relief);
 }
 host.dataset.taiwuTriangles=String(terrain.faces.length/3);
 // Other monuments are lightweight markers, not claimed to reproduce actual buildings.
 for(const d of modelSights){
  if(d.model==='zhutian-old-station'||(d.model==='eluanbi'&&modelOnGround)||d.model==='donggang-gate'||(d.model==='victory-village'&&villagePos))continue;
  const [x,z]=d.point;
  if(!landAt(x,z))continue;
  const pole=new T.Mesh(new T.CylinderGeometry(.09,.12,1.65,5),mat('#694e38'));
  pole.position.set(x,.83+heightAt(x,z),z);
  const sign=new T.Mesh(new T.BoxGeometry(.86,.62,.14),mat('#b85e46'));
  sign.position.set(x,1.54+heightAt(x,z),z);
  if(hasClearFootprint([x,z],.46,routes))sc.add(pole,sign);
 }
 const pointSeed=(k)=>{const a=Math.sin(k*12.9898)*43758.5453;return a-Math.floor(a)};
 const pawn=new T.Group(),human=new T.Group();sc.add(pawn);pawn.add(human);human.scale.setScalar(.58);
 const playerKey='pingtung-county-avatar-v48';let player=normalizeAvatar(AVATAR_DEFAULTS),limbs=null,gaitPhase=0;
 try{player=normalizeAvatar(JSON.parse(sessionStorageBackend.getItem(playerKey)||'null')||AVATAR_DEFAULTS);}catch{}
 function drawAvatar(){gaitPhase=0;limbs=buildAvatarModel(human,player,{articulatedWalk:true});human.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});}
 drawAvatar();host.dataset.avatarSource='v48';
 const profileFields={name:'暱稱',gender:'性別呈現',skin:'膚色',body:'體型',face:'表情',eyeColor:'瞳色',hair:'髮型',hairColor:'髮色',top:'上衣顏色',outfit:'造型',bottom:'下身',hat:'帽子',shoes:'鞋子',accessory:'配件',mobility:'行動方式'};
 const wardrobe=$('#wardrobe');
 wardrobe.onclick=()=>{
  const dlg=document.createElement('dialog');dlg.className='happiness-wardrobe';dlg.setAttribute('aria-label','原版角色自訂');
  dlg.innerHTML='<header><strong>自訂幸福島角色</strong></header><form></form><div class="actions"><button type="button" data-save>套用角色</button><button type="button" data-quit>取消</button></div>';
  const form=dlg.querySelector('form'),inputs={};
  for(const [id,label] of Object.entries(profileFields)){
   const wrap=document.createElement('label');wrap.textContent=label;const input=document.createElement(id==='name'?'input':'select');
   if(id==='name')input.maxLength=18;
   for(const value of AVATAR_OPTIONS[id]||[]){const option=document.createElement('option');option.value=value;option.textContent=value;input.append(option);}
   input.value=player[id];inputs[id]=input;wrap.append(input);form.append(wrap);
  }
  const close=()=>{dlg.remove();wardrobe.focus({preventScroll:true});};
  dlg.addEventListener('close',close,{once:true});
  dlg.querySelector('[data-quit]').onclick=()=>dlg.close();
  dlg.querySelector('[data-save]').onclick=()=>{player=normalizeAvatar(Object.fromEntries(Object.entries(inputs).map(([k,input])=>[k,input.value])));try{sessionStorageBackend.setItem(playerKey,JSON.stringify(player));}catch{}drawAvatar();dlg.close();};
  document.body.append(dlg);dlg.showModal();
 };
 // Unbranded ferries are game models, not the operators' vessels or timetables.
 const ship=new T.Group();ship.visible=false;sc.add(ship);
 const hullShape=new T.Shape();
 hullShape.moveTo(-1.28,-2.45);hullShape.lineTo(1.28,-2.45);hullShape.lineTo(1.28,1.73);
 hullShape.quadraticCurveTo(1.13,2.84,0,3.35);hullShape.quadraticCurveTo(-1.13,2.84,-1.28,1.73);hullShape.closePath();
 const hull=new T.Mesh(new T.ExtrudeGeometry(hullShape,{depth:.49,bevelEnabled:false,curveSegments:7}),mat('#436974'));
 hull.rotation.set(-Math.PI/2,0,Math.PI);hull.position.y=-.58;ship.add(hull);
 const piece=(w,h,d,color,x,y,z)=>{
  const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat(color));m.position.set(x,y,z);ship.add(m);
 };
 piece(2.24,.15,4.15,'#e8d7ab',0,0,-.23);
 piece(1.93,.77,2.75,'#f4eadb',0,.445,-.33);
 piece(2.08,.13,2.85,'#ca7c4b',0,.89,-.33);
 piece(1.78,.29,.035,'#568691',0,.58,1.063);
 for(const x of [-.98,.98])for(const z of [-1.16,-.60,-.04,.52])piece(.035,.24,.35,'#568691',x,.57,z);
 // Keep the deck silhouette within the same collision-free game boat footprint.
 for(const x of [-1.105,1.105]){
  piece(.055,.055,3.93,'#f4ecdb',x,.46,-.26);
  piece(.048,.045,3.93,'#e5d7b5',x,.285,-.26);
  for(const z of [-2.13,-1.68,-1.13,-.56,.02,.62,1.15,1.63])piece(.055,.405,.055,'#f4ecdb',x,.262,z);
  piece(.040,.13,3.75,'#4b8a88',x,-.17,-.24);
  piece(.09,.35,.12,'#cc785a',x,.30,-1.83);
 }
 piece(1.55,.058,.065,'#e9e2ca',0,.46,-2.10);
 for(const x of [-.67,.67])piece(.35,.17,.045,'#c96e52',x,.27,-2.07);
 // Small radar mast and bridge identification lights, intentionally unbranded.
 piece(.08,.31,.08,'#e5d7b5',0,1.09,.78);
 piece(.42,.055,.07,'#efeadc',0,1.26,.78);
 piece(.085,.075,.085,'#f2d4a0',0,1.33,.78);
 piece(.12,.075,.09,'#c85f50',-.95,.97,.76);
 piece(.12,.075,.09,'#68a184', .95,.97,.76);
 host.dataset.countyFerryArt='rail-and-bridge-lights';
 const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
 const driveOriginalTrain=mountOriginalCountyTrain(sc,rail,heightOnTrack,{visibleUntil:Math.min(rail.length,portalAt+(fangshanPortal?.renderEnd??1.28)-.02),occlusion:fangshanPortal?.occlusion,widthAt:()=>1,sizeAt:railArtScale,stations:railwayStations,modern:!illustrativeArt,railTop:built.railTop});host.dataset.trainArt=illustrativeArt?'v48-steam-5':'v549-modern-shuttle-5';
 const closestLand=(p,id,requireTown=null)=>{
  for(let rad=0;rad<34;rad+=.35)for(let k=0;k<24;k++){const q=[p[0]+Math.cos(k*Math.PI/12)*rad,p[1]+Math.sin(k*Math.PI/12)*rad];if(landAt(...q)===id&&(!requireTown||townAt(...q)===requireTown))return q;}
  return null;
 };
 // Ports follow the official place references; waypoints only stage the game ride.
 // Dafu is on the east coast (DBNSA attraction 251 and Gazette map 11303006082).
 // Approach its existing marker from the east in this scaled scene; not real navigation.
 const portSpecs=[
  {key:'donggang',ports:['東港','白沙觀光港'],points:modelFerry,town:'東港鎮'},
  {key:'yanpu',ports:['新園鹽埔漁港','大福漁港'],points:[[120.43733,22.47047],[120.419,22.459],[120.400,22.420],[120.396,22.368],[120.398,22.350],[120.395,22.335],[120.37396,22.33444]].map(p=>geo(...p)),town:'新園鄉'}
 ];
 const crossings=portSpecs.map(x=>({...x,route:measureRoute(roundRoute(x.points,{radius:1.6})),anchors:[closestLand(x.points[0],'main',countyTowns.find(t=>t.name===x.town)?.id),closestLand(x.points.at(-1),'isle')]})).filter(r=>r.anchors.every(Boolean));
 // Keep the model on the water without moving either pier or the player's arrival points.
 // The hull tapers at the bow; test both travel directions against the land mask.
 const waterClearAt=(route,d)=>{
  const p=sampleRoute(route,d);if(!p)return false;
  const ux=Math.sin(p.heading),uz=Math.cos(p.heading),vx=uz,vz=-ux;
  const footprint=[[0,0],[-1.32,0],[1.32,0],[-1.32,1.7],[1.32,1.7],[-1.28,2.43],[1.28,2.43],[-.82,2.82],[.82,2.82],[0,3.43]];
  return footprint.every(([x,z])=>[-1,1].every(k=>!landAt(p.x+k*(vx*x+ux*z),p.z+k*(vz*x+uz*z))));
 };
 for(const crossing of crossings){
  const route=crossing.route,edge=Math.min(14,route.length*.20);let start=null,end=null;
  for(let step=0;step<=edge;step+=.35){
   if(start===null&&waterClearAt(route,step))start=step;
   if(end===null&&waterClearAt(route,route.length-step))end=route.length-step;
   if(start!==null&&end!==null)break;
  }
  if(start!==null&&end!==null&&end>start&&Array.from({length:Math.ceil((end-start)/.45)+1},(_,i)=>Math.min(end,start+i*.45)).every(d=>waterClearAt(route,d)))crossing.waterView={start,end};
 }
 host.dataset.ferryWaterClearance=String(crossings.filter(x=>x.waterView).length);
 const mainDock=crossings.find(r=>r.key==='donggang')?.anchors[0],subDock=crossings.find(r=>r.key==='yanpu')?.anchors[0];
 const direction=(p)=>landAt(...p)==='isle'?1:0;
 const nearestDock=(p)=>{
  if(!landAt(...p))return null;
  const i=direction(p);
  let best=null,d=7;
  for(const x of crossings){const a=x.anchors[i],k=Math.hypot(p[0]-a[0],p[1]-a[1]);if(k<d){d=k;best={crossing:x,from:i};}}
  return best;
 };
 // Four grounded, low-poly port markers. Match major colors and each dock's route, not exact buildings.
 // Miniature Vase Rock. Coordinates: Dapeng Bay National Scenic Area, attraction 222.
 // Keep the entire small rock offshore and clear of both operational ferry paths.
 const vaseRef=geo(120.38076,22.35566);
 let vase=null,vaseTarget=null;
 const vaseOffshore=p=>Array.from({length:12},(_,i)=>[p[0]+.83*Math.cos(i*Math.PI/6),p[1]+.83*Math.sin(i*Math.PI/6)]).every(q=>!landAt(...q));
 for(let d=0;d<=2.40&&!vase;d+=.15){
  for(let i=0;i<(d?24:1);i++){
   const p=[vaseRef[0]+d*Math.cos(i*Math.PI/12),vaseRef[1]+d*Math.sin(i*Math.PI/12)];
   if(!landAt(...p)&&vaseOffshore(p)&&crossings.every(c=>distanceToRoute(p,c.points)>1.6&&c.anchors.every(a=>Math.hypot(p[0]-a[0],p[1]-a[1])>1.8))){vase=p;break;}
  }
 }
 if(vase){
  const rock=new T.Group();rock.position.set(vase[0],-.76,vase[1]);rock.rotation.y=.23;sc.add(rock);vaseTarget=rock;
  const profile=[[.43,0],[.45,.17],[.34,.29],[.28,.45],[.34,.66],[.46,.81],[.63,1.02],[.69,1.19],[.58,1.38],[.47,1.44]];
  const strata=['#8f8468','#a39474','#a19378','#a89879','#b2a180','#b3a383','#b1a07e','#c0b090','#ada286'];
  for(let j=1;j<profile.length;j++){
   const [a,y]=profile[j-1],[b,h]=profile[j];
   const shell=new T.Mesh(new T.CylinderGeometry(b,a,h-y,9,1,false),mat(strata[j-1]));
   const height=(h+y)/2,shape=shell.geometry.attributes.position;
   for(let m=0;m<shape.count;m++){
    const px=shape.getX(m),pz=shape.getZ(m),py=shape.getY(m)+height,angle=Math.atan2(pz,px);
    const crag=1+.11*Math.cos(angle*3+.65)+.065*Math.sin(angle*5-.7);
    shape.setXYZ(m,px*crag+.13*py*py,shape.getY(m),pz*crag*.78-.07*py);
   }
   shell.geometry.computeVertexNormals();
   shell.position.set(0,height,0);shell.castShadow=true;rock.add(shell);
  }
  for(const [x,y,z,r,col] of [[-.24,1.45,-.17,.22,'#587445'],[.06,1.50,.07,.27,'#748054'],[.26,1.44,-.13,.19,'#5d7b50'],[-.02,1.51,-.20,.18,'#78935b']]){
   const leaf=new T.Mesh(new T.IcosahedronGeometry(r,1),mat(col));leaf.position.set(x,y,z);leaf.scale.y=.55;rock.add(leaf);
  }
  // Broken foam arcs at the real game water line visually attach the reef to the sea.
  for(const [start,arc,opacity] of [[.42,1.20,.62],[2.60,.87,.49],[4.55,.82,.39]]){
   const foam=new T.Mesh(new T.RingGeometry(.52,.56,23,1,start,arc),
    new T.MeshBasicMaterial({color:'#dcedd9',transparent:true,opacity,depthWrite:false,side:T.DoubleSide}));
   foam.rotation.x=-Math.PI/2;foam.position.set(vase[0],-.717,vase[1]);foam.scale.y=.72;sc.add(foam);
  }
  modelSights.push({point:vase,name:'花瓶岩',description:'長期受海水侵蝕的珊瑚礁岩，上方寬、腰身窄，頂部留有海岸植物。遊戲中在岸邊欣賞，不把礁岩當作可踏步的陸地。',source:'https://www.dbnsa.gov.tw/zh-tw/attraction/AttractionPage?a=222',model:'vase-rock'});
  host.dataset.liuVaseRock=vase.map(v=>v.toFixed(2)).join(',');
  host.dataset.liuVaseOffset=Math.hypot(vase[0]-vaseRef[0],vase[1]-vaseRef[1]).toFixed(2);
 }
 const harborNames={'donggang':['東港渡輪','白沙'],'yanpu':['鹽埔渡輪','大福']};
 const harborSigns=[];
 let markerCount=0;
 for(const crossing of crossings)for(const [idx,a] of crossing.anchors.entries()){
  const side=idx===0?'main':'isle',town=townAt(...a);
  const radius=1.36;
  let spot=null;
  for(let d=2;d<=5&&!spot;d+=.4)for(let k=0;k<18&&!spot;k++){
   const b=[a[0]+Math.cos(k*Math.PI/9)*d,a[1]+Math.sin(k*Math.PI/9)*d];
   if(landAt(...b)!==side||townAt(...b)!==town||!hasClearFootprint(b,radius,routes)||gatePos&&Math.hypot(b[0]-gatePos[0],b[1]-gatePos[1])<radius+3.1)continue;
   if(Array.from({length:12},(_,i)=>[b[0]+radius*Math.cos(i*Math.PI/6),b[1]+radius*Math.sin(i*Math.PI/6)]).some(p=>landAt(...p)!==side||townAt(...p)!==town))continue;
   if(crossings.some(c=>c.anchors.some(q=>q!==a&&Math.hypot(q[0]-b[0],q[1]-b[1])<2.4)))continue;
   spot=b;
  }
  if(!spot)continue;
  const port=new T.Group();port.position.set(spot[0],0,spot[1]);port.scale.setScalar(.34);sc.add(port);/* V5.96 proportion pass (.52) */
  const add=(x,y,z,w,h,l,col)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,l),mat(col));m.position.set(x,y,z);port.add(m);return m;};
  const isBaisha=crossing.key==='donggang'&&idx===1;
  const isDafu=crossing.key==='yanpu'&&idx===1;
  const color=isBaisha?'#3e7778':isDafu?'#a25742':crossing.key==='yanpu'?'#2d7972':'#a15135';
  add(0,.11,0,2.4,.22,1.18,'#c8b991');
  for(const x of [-.95,.95])for(const z of [-.40,.40])add(x,.80,z,.12,1.54,.12,'#635b45');
  add(0,1.61,0,2.44,.19,1.22,color);
  if(isBaisha){
   // Original miniature boarding shelter, not a surveyed reconstruction.
   add(0,.255,0,2.38,.07,1.15,'#ddd0ad');
   add(0,1.45,.57,2.18,.095,.045,'#f0dfb9');
   for(const x of [-.52,.52]){
    add(x,.48,-.30,.7,.095,.28,'#a27a58');
    add(x,.64,-.425,.7,.24,.06,'#b48661');
    for(const dx of [-.24,.24])add(x+dx,.36,-.30,.068,.15,.20,'#587170');
   }
   for(const x of [-.96,.96])add(x,1.04,.57,.14,.23,.055,'#f5df9f');
   host.dataset.baishaShelter='timber-teal';
  }
  if(isDafu){
   // Original fishing-harbor waiting deck, not a reconstruction of actual port buildings.
   add(0,.235,0,2.36,.055,1.14,'#d5c7a5');
   add(0,.46,-.51,2.11,.46,.13,'#e5d7b5');
   for(const x of [-.78,-.51,-.24,.03,.30,.57,.84])add(x,.83,-.54,.085,.48,.095,'#7c8b7d');
   add(0,1.09,-.54,2.04,.095,.14,'#8d7660');
   for(const x of [-.96,.96]){
    add(x,.31,.41,.16,.21,.16,'#8d7660');
    add(x,1.31,.55,.13,.18,.12,'#f2d7a1');
   }
   add(0,1.53,.42,2.40,.10,.16,'#844b40');
   add(0,1.73,0,2.42,.055,1.10,'#bd7455');
   for(const x of [-.81,-.39,.03,.45,.87])add(x,1.77,0,.044,.026,1.11,'#954e42');
   host.dataset.dafuHarborArt='red-roof-deck';
  }
  const label=document.createElement('canvas');label.width=256;label.height=96;
  const g=label.getContext('2d');g.fillStyle='#fff1d3';g.fillRect(0,0,256,96);g.strokeStyle=color;g.lineWidth=9;g.strokeRect(4,4,248,88);
  g.fillStyle='#243e35';g.font='bold 44px system-ui, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(isBaisha?'白沙觀光港':isDafu?'大福漁港':harborNames[crossing.key][idx],128,51,229);
  const tex=new T.CanvasTexture(label);tex.colorSpace=T.SRGBColorSpace;
  const sign=new T.Sprite(new T.SpriteMaterial({map:tex}));sign.position.set(0,isBaisha?2.16:isDafu?2.21:2.5,0);sign.scale.set(isBaisha||isDafu?2.56:3.4,isBaisha||isDafu?.96:1.275,1);port.add(sign);
  harborSigns.push({key:crossing.key,idx,sign,spot,marker:port,baseX:sign.scale.x,baseY:sign.scale.y});
  markerCount++;
 }
 host.dataset.harborMarkers=String(markerCount);
 const bay=closestLand(geo(...BAY_BRIDGE.location),'main');
 const taiwuEntry=$('#taiwu-entry'),taiwuNominal=closestLand(geo(...TAIWU_MARKER),'main','T29');
 let taiwuGate=null;
 if(taiwuNominal)for(let r=0;r<6&&!taiwuGate;r+=.45)for(let k=0;k<20&&!taiwuGate;k++){
  const b=[taiwuNominal[0]+r*Math.cos(k*Math.PI/10),taiwuNominal[1]+r*Math.sin(k*Math.PI/10)];
  if(townAt(...b)==='T29'&&hasClearFootprint(b,.85,routes)&&[[0,.65],[0,-.65],[.65,0],[-.65,0]].every(([x,z])=>townAt(b[0]+x,b[1]+z)==='T29'))taiwuGate=b;
 }
 if(taiwuGate){
  const gate=new T.Group();gate.position.set(taiwuGate[0],heightAt(...taiwuGate),taiwuGate[1]);sc.add(gate);
  const piece=(w,h,d,x,y,z,color)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat(color));m.position.set(x,y,z);gate.add(m);};
  for(const x of [-.64,.64])piece(.14,1.33,.16,x,.66,0,'#6d5846');
  piece(1.56,.33,.18,0,1.36,0,'#53765d');piece(1.64,.07,.32,0,1.56,0,'#c0a07b');
 }
 host.dataset.taiwuEntrance=String(Boolean(taiwuGate));
 // Local miniature of Minhe/Baozhong streets; marker may be offset for road clearance.
 const wanluanEntry=$('#wanluan-entry'),wanluanNominal=closestLand(geo(120.56875,22.57395),'main','T12');
 let wanluanGate=null;
 if(wanluanNominal)for(let r=0;r<5&&!wanluanGate;r+=.35)for(let i=0;i<24&&!wanluanGate;i++){
  const b=[wanluanNominal[0]+r*Math.cos(i*Math.PI/12),wanluanNominal[1]+r*Math.sin(i*Math.PI/12)];
  if(townAt(...b)==='T12'&&hasClearFootprint(b,.92,routes)&&[[0,.60],[0,-.60],[.60,0],[-.60,0]].every(([x,z])=>townAt(b[0]+x,b[1]+z)==='T12'))wanluanGate=b;
 }
 if(wanluanGate){
  const marker=new T.Group();marker.position.set(wanluanGate[0],heightAt(...wanluanGate),wanluanGate[1]);sc.add(marker);
  const panel=(w,h,d,x,y,z,color)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat(color));m.position.set(x,y,z);marker.add(m);};
  panel(1.52,.09,.66,0,.04,0,'#caaf8a');
  for(const x of [-.63,.63])panel(.12,1.22,.14,x,.65,0,'#715040');
  panel(1.46,.31,.17,0,1.19,0,'#9f5749');panel(1.57,.08,.34,0,1.39,0,'#d8ad79');
 }
 host.dataset.wanluanEntrance=String(Boolean(wanluanGate));


 // Stage the venue within town; this is a game marker, not a surveyed address.
 const hengchunEntry=$('#hengchun-entry');
 const ids={T01:'pingtung',T02:'chaozhou',T03:'donggang',T04:'hengchun',T08:'jiuru',T10:'yanpu',T13:'neipu',T14:'zhutian',T16:'fangliao'};
 const centers=Object.fromEntries(VENUE_PINS.map(([town,lon,lat])=>[ids[town],[town,...geo(lon,lat)]]));
 centers.xiaoliuqiu=['T22',...geo(120.374,22.339)];
 const bayTrigger=bay&&{point:bay,radius:3.0};
 const stationSite={point:[northStation.x,northStation.z],radius:3.7};
 const reserved=[zhOld&&{point:[zhOld.x,zhOld.z],radius:zhOld.radius},stationSite,{point:[northStation.chao.x,northStation.chao.z],radius:3.9},wanluanGate&&{point:wanluanGate,radius:2.5},villagePos&&{point:villagePos,radius:3.8},gatePos&&{point:gatePos,radius:3},towerPos&&{point:towerPos,radius:2.4*towerScale},bayTrigger].filter(Boolean);
 for(const p of clearPlatforms)reserved.push({point:p.position,radius:p.radius??Math.hypot(p.length,p.width)*.5});
 if(fangliao)reserved.push(fangliao.reserved);
 if(landPilot)reserved.push({point:fangshanPortal.point,radius:4.55});
 // Source-derived water corridors exclude decorative footprints without
 // changing the ferry, route geometry, or the shared movement mask.
 const hydroCorridors=[
  waterCorridor(mouth596.line.map(p=>[...p,.35])),
  waterCorridor(donggangMid.points.map((p,i)=>[...p,donggangMid.halfWidth(donggangMid.lengths[i])+.08])),
  ...[linbianWaterModel,laisheModel].map(m=>waterCorridor(m.route.map(p=>[p.x,p.z,p.w*p.tail+.08]))),
  ...creekModel.channels.map(c=>waterCorridor(c.route.points.map(p=>[...p,c.id==='river'?.40:.12]))),
  waterCorridor(makeGangkouRiver(geo).profile(.20).map(p=>[...p.p,p.width+.07]))
 ];
 const plotWet=(x,z)=>bayLand.water(x,z)||harbor.water(x,z)||waterfront.water(x,z)||gaoping.inWater(x,z)||!townAt(x,z);
 let rejectedWaterPlots=0;
 const plotClear=(x,z,r)=>{const ok=dryPlotFootprint(x,z,r,plotWet,hydroCorridors);if(!ok)rejectedWaterPlots++;return ok;};
 const v541RoadKeepout=PRIMARY_ROAD_SOURCE.flatMap(s=>s.parts.map(p=>({points:p.map(q=>geo(...q)),halfWidth:.17,buffer:.12})));
 const fixedVisualRoads=[{points:railwayPoints,halfWidth:TRANSPORT_STYLE.railDeckFull/2,buffer:.12},...finishedRoads.map(points=>({points,halfWidth:TRANSPORT_STYLE.roadFull/2,buffer:.12})),{points:dryTail,halfWidth:TRANSPORT_STYLE.roadFull/2,buffer:.12}];
 const harborBuildingClear=makeRouteClearance([...fixedVisualRoads.map(v=>({...v,buffer:.035})),...v541RoadKeepout.map(v=>({...v,halfWidth:.087,buffer:.025}))]);
 const marketAnchor=waterfront.market.reduce((a,p)=>[a[0]+p[0]/waterfront.market.length,a[1]+p[1]/waterfront.market.length],[0,0]),marketRadius=Math.max(...waterfront.market.map(p=>Math.hypot(p[0]-marketAnchor[0],p[1]-marketAnchor[1])));
 // Replace the market's enclosing circle only for source polygons. Keep the
 // exact same traffic buffers, true market ring, reserved sites and water masks.
 const harborRoadEnvelope=routeFootprintIndex([...fixedVisualRoads.map((v,i)=>({...v,buffer:.035,kind:i===0?'rail':'road',name:'existing-'+i})),...v541RoadKeepout.map((v,i)=>({...v,halfWidth:.087,buffer:.025,kind:'source-road',name:'primary-'+i}))]);
 /* V5.96 U6: 台27 north of 長治 (x>-15, far from the 劉厝橋 split and the two verified frontages) drops short-leg jogs and rounds its corners; the 屏東市/萬丹 part keeps its source vertices. */
 const smoothPt27East=pts=>{let k=pts.length;while(k>0&&pts[k-1][0]>-15)k--;if(pts.length-k<3)return pts;const len=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);let east=pts.slice(k);for(let changed=true;changed;){changed=false;for(let i=1;i<east.length-1;i++){const a=east[i-1],b=east[i],c=east[i+1],la=len(a,b),lc=len(b,c);const turn=Math.acos(Math.max(-1,Math.min(1,((b[0]-a[0])*(c[0]-b[0])+(b[1]-a[1])*(c[1]-b[1]))/Math.max(1e-9,la*lc))));if(turn>.7&&Math.min(la,lc)<.35){east.splice(i,1);changed=true;break;}}}const head=pts.slice(0,k),i0=head.findIndex(p=>p[1]>-84.5&&p[1]<-68.3),i1=head.findLastIndex(p=>p[1]>-84.5&&p[1]<-68.3);if(i0>0&&i1>i0&&i1<head.length-1){/* V5.96 U6: 萬丹段 (between the 萬丹交流道 seat on the straight leg and the 劉厝橋 split, both left on source vertices) gets the same jog removal and rounding */let mid=head.slice(i0-1,i1+2);for(let changed=true;changed;){changed=false;for(let i=1;i<mid.length-1;i++){const a=mid[i-1],b=mid[i],c=mid[i+1],la=len(a,b),lc=len(b,c);const turn=Math.acos(Math.max(-1,Math.min(1,((b[0]-a[0])*(c[0]-b[0])+(b[1]-a[1])*(c[1]-b[1]))/Math.max(1e-9,la*lc))));if(turn>.45&&Math.min(la,lc)<.35){mid.splice(i,1);changed=true;break;}}}head.splice(i0-1,i1-i0+3,...smoothPolyline(mid));}return [...head,...smoothPolyline(east)];};
 const referencePaths=[{name:'台24線',halfWidth:TRANSPORT_STYLE.secondaryHalf,points:smoothPolyline(TAI24_SOURCE.points.map(p=>geo(...p)))},{name:'台9線東段',halfWidth:TRANSPORT_STYLE.secondaryHalf,points:smoothPolyline(TAI9_EAST.points.map(p=>geo(...p)))},...EXTRA_PROVINCIAL.map(v=>({...v,halfWidth:TRANSPORT_STYLE.secondaryHalf,points:(v.route===27?smoothPt27East:smoothPolyline)(v.points.map(p=>geo(...p)))}))];/* 台27 keeps its source vertices: the 劉厝橋 split locates its span by them *//* V5.96: corners rounded through the source vertices */
 const hengchunReferences=hengchunRoadReferences();
 // Art only (V5.96 hourly): the source line doubles back in a tight parking
 // loop beside the 鵝鑾鼻 lighthouse; drawn at road width it reads as a
 // zigzag knot. Short spans that bend back on themselves (chord < .6, path
 // > 1.35 x chord, within 6 vertices) are drawn as their chord. The source
 // vertices and receipts above are unchanged.
 const hengchunHooks=[];
 const dropHooks=(pts,name)=>{const out=pts.slice();const len=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
  for(let i=0;i<out.length-2;i++)for(let j=Math.min(out.length-1,i+6);j>=i+2;j--){const c=len(out[i],out[j]);if(!(c<.6))continue;let l=0;for(let k=i;k<j;k++)l+=len(out[k],out[k+1]);if(l>1.35*c){hengchunHooks.push({name,at:out[i].map(v=>+v.toFixed(2)),dropped:j-i-1,path:+l.toFixed(2),chord:+c.toFixed(2)});out.splice(i+1,j-i-1);break;}}
  return out;};
 // V5.96 hourly :41 (U27): the 鵝鑾鼻至港口 supplement started beside the end
 // of the drawn 台26 surface, so the two strips lay side by side and a khaki
 // street-end link patched the gap. Art only: drop its first vertices within
 // .3 of that end and start it from the 台26 end, leaving along the 台26
 // tangent, so the two roads meet at one seam. Source vertices are unchanged.
 const t26Tail=roads.find(w=>w.name==='台26線｜恆春半島')?.points;
 const joinT26=(pts,name)=>{if(!t26Tail||t26Tail.length<2||!/鵝鑾鼻至港口/.test(name))return pts;const e=t26Tail.at(-1),pe=t26Tail.at(-2),l=Math.hypot(e[0]-pe[0],e[1]-pe[1])||1,u=[(e[0]-pe[0])/l,(e[1]-pe[1])/l];let i=0;while(i<pts.length-3&&Math.hypot(pts[i][0]-e[0],pts[i][1]-e[1])<.3)i++;return [e,[e[0]+u[0]*.12,e[1]+u[1]*.12],...pts.slice(i)];};
 const hengchunSurfaces=hengchunReferences.map(v=>({...v,halfWidth:TRANSPORT_STYLE.secondaryHalf,points:smoothPolyline(joinT26(dropHooks(v.points.map(p=>geo(...p)),v.name),v.name))}));
 host.dataset.hengchunHooks=JSON.stringify(hengchunHooks);
 const nationalSelection=selectNationalSurfacePaths(NATIONAL3_EDGES,geo,TRANSPORT_STYLE.roadFull/2);

 const expresswayPaths=expressways(geo),localStreets=junctionStreets(geo).map(w=>crossingWater.some(c=>c.bridges.some(id=>w.name.endsWith(' OSM '+id)))?w:{...w,points:smoothPolyline(w.points)});/* bridge streets keep source vertices */
 // V5.96 hourly :21 (U2): the two 潮州路 carriageways run on past the 台88
 // 竹田端 ramp merge and stop square on the 東港溪 north bank, with no drawn
 // road ahead or across the river (extraction boundary). Art only: end each
 // carriageway's drawn strip at its last vertex still riding the ramp path
 // (<.07), so the lanes finish with the ramp instead of at the riverbank.
 {
  const ramp=expresswayPaths.filter(p=>p.name==='竹田端'&&p.points?.length>1);
  const sd=(p,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],L=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/L));return Math.hypot(p[0]-a[0]-dx*t,p[1]-a[1]-dz*t);};
  const onRamp=p=>ramp.some(r=>{for(let i=1;i<r.points.length;i++)if(sd(p,r.points[i-1],r.points[i])<.07)return true;return false;});
  const riverTail={'121941552':'head','121941569':'tail'};
  for(let k=0;k<localStreets.length;k++){
   const w=localStreets[k],end=riverTail[String(w.name).match(/ OSM (\d+)$/)?.[1]];
   if(!end||!String(w.name).startsWith('潮州路'))continue;
   const pts=end==='head'?[...w.points].reverse():[...w.points];
   let cut=-1;for(let i=pts.length-1;i>=0;i--){if(onRamp(pts[i])){cut=i;break;}}
   if(cut<2||cut>=pts.length-1)continue;
   const kept=pts.slice(0,cut+1);
   localStreets[k]={...w,points:end==='head'?kept.reverse():kept,apron:end==='head'?'start':'end'};/* U63: ease the trimmed end down to grade */
  }
 }
 const frontages=pt27Frontages(geo,referencePaths.find(w=>w.route===27),districtHalls);
 const hallRoadEnvelope=routeFootprintIndex([...localStreets,...expresswayPaths,...bayRoads,...referencePaths,...hengchunSurfaces].map(w=>({...w,buffer:.012,kind:'hall-road'})));
 const harborFootprintCheck=(ring,source)=>{
  const g=footprintConflict(ring,harborRoadEnvelope),marketDistance=ringDistance(ring,waterfront.market),conflicts=[...g.conflicts];
  if(source.town){
   if(!hallInsideTown(ring,countyTowns.find(t=>t.id===source.town)?.shape,mapToWorld,inRing))conflicts.push('town-boundary-review');
   conflicts.push(...footprintConflict(ring,hallRoadEnvelope).conflicts.filter(c=>c!=='hall-road:台27線'||!frontages.supports(source)));
  }
  if(!Number.isFinite(marketDistance)||marketDistance<=.008)conflicts.push('market-original-polygon');
  for(const [i,f] of reserved.entries())if(pointRingDistance(f.point,ring)<=f.radius+.008)conflicts.push('reserved-site-'+i);
  return {...g,ok:conflicts.length===0,conflicts,marketDistance,mode:'exact-source-ring'};
 };
 const harborSource=staticRender.capture('source-harbor-buildings',()=>mountHarborBuildings(sc,{geo,heightAt:stationGround,landAt:dryPhysicalMain,clear:(x,z,r)=>dryPlotFootprint(x,z,r,(x,z)=>dryPhysicalMain(x,z)!=='main',hydroCorridors),footprintCheck:harborFootprintCheck,cover:exactCellCover}));
 reserved.push(...harborSource.footprints);host.dataset.harborSourceBuildings=JSON.stringify(harborSource.receipt);
 const gateAnchor=gateway?.point??geo(120.44852,22.46314);
 gatePlacement=planGateAtAnchor(gateAnchor,{heightAt,landAt,townAt,skirt:foundationSkirt,clear:(x,z,r)=>plotClear(x,z,r)&&harborBuildingClear([x,z],r)&&Math.hypot(x-marketAnchor[0],z-marketAnchor[1])>marketRadius+r+.012&&reserved.every(f=>Math.hypot(x-f.point[0],z-f.point[1])>f.radius+r+.012)});
 if(gatePlacement.placed){gatePos=gatePlacement.point;gateTarget=makeDonglongGate(gatePlacement);gateGround=true;reserved.push({point:gatePos,radius:gatePlacement.radius,kind:'source-point-gateway'});}
 host.dataset.donggangGateway=String(gateGround);host.dataset.donggangGatewayPlacement=JSON.stringify(gateGround?{placed:true,anchor:gateAnchor,point:gatePos,offset:0,scale:gatePlacement.scale,foundationSamples:gatePlacement.foundation.samples,mode:gatePlacement.mode}:{placed:false,anchor:gateAnchor,point:gateAnchor,reason:gatePlacement.reason,mode:'source-reference-only'});
 const placesV541=mountV541Places(sc,{geo,townAt,landAt,heightAt,reserved,gatewayRoads:[...roads.map(r=>r.points),...localStreets.filter(w=>!w.bridge).map(w=>w.points)],gatewayDecks:expresswayPaths.filter(w=>w.bridge==='yes'&&w.points?.length>1),shore:mainlandShore.map(p=>mapToWorld(...p)),nearWater:(x,z)=>gaoping.inWater(x,z)||[[.4,0],[-.4,0],[0,.4],[0,-.4]].some(([dx,dz])=>gaoping.inWater(x+dx,z+dz)),reduceMotion:()=>reduceMotion.matches,
  clear:(x,z,r)=>plotClear(x,z,r)&&hasClearFootprint([x,z],r,routes)&&hasClearFootprint([x,z],r,v541RoadKeepout),
  clearFixed:(x,z,r)=>plotClear(x,z,r)&&hasClearFootprint([x,z],r,fixedVisualRoads)&&hasClearFootprint([x,z],r,v541RoadKeepout),
  existing:[{id:'eluanbi',name:'鵝鑾鼻燈塔',town:'T04',point:towerAnchor,anchor:towerAnchor,offset:0,scale:towerPlacement.scale,placementMode:towerPlacement.mode,reason:towerPlacement.reason,referenceLabel:!modelOnGround,source:ELUANBI_REFERENCE.source,target:towerTarget,yaw:0},{id:'donglong',name:'東港東隆宮黃金牌樓',town:'T03',point:gatePos??gateAnchor,anchor:gateAnchor,offset:gateGround?0:undefined,scale:gatePlacement.scale,placementMode:gateGround?'fixed-source-anchor':'source-reference-only',reason:gatePlacement.reason,referenceLabel:!gateGround,target:gateTarget,yaw:0},{id:'vase-rock',name:'小琉球花瓶岩',town:'T22',point:vase??vaseRef,target:vaseTarget,yaw:.23,offshore:true},{id:'dajian-peak',name:'墾丁大尖山（岩峰參考）',town:'T04',point:geo(120.8065,21.9565),referenceLabel:true,source:'V5.40 QA M-05a'}]});
 host.dataset.v541Places=JSON.stringify(placesV541.entries.map(({id,name,placed,point,anchor,offset,scale,placementMode,reason})=>({id,name,placed,point,anchor,offset,scale,placementMode,reason})));host.dataset.fixedLandmarkAudit=JSON.stringify(placesV541.fixedAudit);
 host.dataset.v541BoundaryEdges=String(placesV541.segments);
 // Each landmark keeps its own group, so LOD labels, picking and bounds stay unchanged.
 for(const target of placesV541.staticTargets)staticRender.addRoots('v541-landmark',[target],target);
 host.dataset.landmarkLodAudit=JSON.stringify(placesV541.lod.audit());
 const decorativeGuard=decorativeRoadGuard([...localStreets,...expresswayPaths,...bayRoads,...referencePaths,...hengchunSurfaces,...nationalSelection.paths]);
 const expresswayClear=makeRouteClearance([...expresswayPaths,...localStreets]);
 const originalArt=mountOriginalTownArt(sc,{centers,localities:countyTowns,routes,raster:(x,z)=>plotWet(x,z)?null:townAt(x,z),heightAt,reserved,plotClear:(x,z,r)=>expresswayClear([x,z],r)&&plotClear(x,z,r),sceneryClear:decorativeGuard.check});
 staticRender.addRoots('decorative-town',originalArt.staticRenderRoots);
 for(const model of originalArt.staticVenueModels)staticRender.addRoots('venue-building',[model],model);
 host.dataset.decorativeSourceRoadGuard=JSON.stringify(decorativeGuard.audit());host.dataset.greenbeltBatching=JSON.stringify(originalArt.greenbeltBatching);
 host.dataset.plotWaterAudit=JSON.stringify({accepted:originalArt.plots.length,rejected:rejectedWaterPlots,unsafe:originalArt.plots.filter(p=>!dryPlotFootprint(...p.point,p.radius,plotWet,hydroCorridors)).length});
 originalArt.footprints.push(...placesV541.footprints,...harborSource.footprints.map(f=>({x:f.point[0],z:f.point[1],radius:f.radius,sourceId:f.sourceId,kind:f.kind})),...(gateGround?[{x:gatePos[0],z:gatePos[1],radius:gatePlacement.radius}]:[]));
 if(modelOnGround)originalArt.footprints.push({x:towerAnchor[0],z:towerAnchor[1],radius:towerPlacement.radius});
 if(fangliao)originalArt.footprints.push(fangliao.footprint);
 if(landPilot)for(const n of [0,1.18,2.35])originalArt.footprints.push({x:fangshanPortal.point[0]+Math.sin(fangshanPortal.direction)*n,z:fangshanPortal.point[1]+Math.cos(fangshanPortal.direction)*n,radius:1.64});
 host.dataset.venueLayouts=JSON.stringify(originalArt.venueLayouts);
 host.dataset.venueHighwayConflicts=JSON.stringify(originalArt.venueLayouts.filter(v=>v.point&&!expresswayClear(v.point,v.radius)).map(v=>v.region));
 host.dataset.originalVenueCount=String(originalArt.landmarks.length);host.dataset.originalVenueIds=originalArt.landmarks.map(x=>x.id).join(',');
 host.dataset.originalTownCount=String(originalArt.siteSpots.length);
 const kitchen=originalArt.landmarks.find(v=>v.id==='hengchun_hall')?.point??null;
 host.dataset.hengchunVenue=String(Boolean(kitchen));
 const openOriginalInterior=mountInterior(), venueRay=new T.Raycaster();
 let tapTarget=null,routePoints=[],bikeTarget=null,tapMessage='',tapUntil=0,cameraZoom=1,cameraJumpUntil=0;
 const viewLatch=createViewLatch();host.dataset.cameraRequest='0';host.dataset.cameraRendered='0';
 const contactAuditEnabled=new URLSearchParams(location.search).get('contactAudit')==='1';let motionAudit=null,motionToken=null;
 const motionProbeRay=new T.Raycaster();
 function requestCameraJump(){cameraJumpUntil=performance.now()+550;host.dataset.cameraRequest=String(viewLatch.request());}
 const tapRing=new T.Mesh(new T.RingGeometry(.25,.36,32),new T.MeshBasicMaterial({color:0xffeb9c,side:T.DoubleSide,depthWrite:false,transparent:true,opacity:.95}));
 tapRing.rotation.x=-Math.PI/2;tapRing.visible=false;sc.add(tapRing);
 const tapStop=()=>{tapTarget=null;routePoints=[];bikeTarget=null;tapRing.visible=false;tapUntil=0;};
 const tapNotice=s=>{tapMessage=s;tapUntil=clock+2.7;};

 const bayEntry=$('#bay-entry');
 // Explicit development-only start on the mainland, never a shortcut to the bridge or an island.
 const playtestStart=null;
 const nearBayStart=playtestStart==='bay';
 const civicStart=originalArt.siteSpots.find(v=>v.region==='pingtung')?.point;
 const streetscape=staticRender.capture('civic-streetscape',()=>buildCivicStreetscape(sc,civicStart,heightAt,(x,z,r)=>
  Math.hypot(x-northStation.x,z-northStation.z)>r+3.7&&hasClearFootprint([x,z],r+.30,routes)&&[...Array.from({length:14},(_,i)=>[Math.cos(i*Math.PI/7)*r,Math.sin(i*Math.PI/7)*r]),[0,0]].every(([u,v])=>landAt(x+u,z+v)==='main'&&heightAt(x+u,z+v)<.14)&&
  plotClear(x,z,r)&&reserved.every(a=>Math.hypot(x-a.point[0],z-a.point[1])>r+a.radius+.40)&&
  originalArt.footprints.every(a=>Math.hypot(x-a.x,z-a.z)>r+a.radius+.65)&&
  Math.hypot(x-civicStart[0],z-civicStart[1]-4.2)>r+1.45));
 originalArt.footprints.push(...streetscape.footprints);
 if(zhOld)originalArt.footprints.push({x:zhOld.x,z:zhOld.z,radius:1.08});
 host.dataset.civicStreetscape=streetscape.plots.map(d=>d.kind).join(',');
 const greenery=addCivicGreens(sc,civicStart,(x,z,r)=>hasClearFootprint([x,z],r+.23,routes)&&
  plotClear(x,z,r)&&streetscape.plots.every(p=>Math.hypot(x-p.x,z-p.z)>r+p.r+.25)&&
  [[0,0],[-r,0],[r,0],[0,-r],[0,r]].every(([u,v])=>townAt(x+u,z+v)==='T01'&&heightAt(x+u,z+v)<.23)&&
  reserved.every(a=>Math.hypot(x-a.point[0],z-a.point[1])>r+a.radius+.25)&&
  originalArt.footprints.every(a=>Math.hypot(x-a.x,z-a.z)>r+a.radius+.65),heightAt);
 originalArt.footprints.push(...greenery);host.dataset.civicGreens=String(greenery.length);
 if(candidate&&illustrativeArt){
  const trees=mountRidgeForest(sc,geo(120.760,22.72),heightAt,(x,z,r)=>
   hasClearFootprint([x,z],r+.48,protection)&&landAt(x,z)==='main'&&!donggangMid.sample(x,z,r+.16)&&
   !linbianWaterModel.sample(x,z,r+.12)&&!laisheModel.sample(x,z,r+.12)&&
   creekModel.channels.every(c=>distanceToRoute([x,z],c.route.points)>r+.45)&&
   originalArt.footprints.every(f=>Math.hypot(x-f.x,z-f.z)>r+f.radius+.18)&&
   reserved.every(f=>Math.hypot(x-f.point[0],z-f.point[1])>r+f.radius+.20),landAt);
  originalArt.footprints.push(...trees);host.dataset.ridgeForest=String(trees.length);host.dataset.ridgeRootAudit=JSON.stringify(trees.audit);
 }

 const landscapeMosaic=illustrativeArt?mountLandscapeMosaic(sc,{geo,heightAt,landAt,mobile:mobileArt,clear:(x,z,r)=>
  landAt(x,z)==='main'&&hasClearFootprint([x,z],r+.35,protection)&&!donggangMid.sample(x,z,r+.18)&&!linbianWaterModel.sample(x,z,r+.18)&&!laisheModel.sample(x,z,r+.18)&&
  creekModel.channels.every(c=>distanceToRoute([x,z],c.route.points)>r+.45)&&
  originalArt.footprints.every(f=>Math.hypot(x-f.x,z-f.z)>r+f.radius+.22)&&reserved.every(f=>Math.hypot(x-f.point[0],z-f.point[1])>r+f.radius+.22)}):{fields:0,trees:0,footprints:[],focus:geo(120.55,22.64)};
 originalArt.footprints.push(...landscapeMosaic.footprints);
 host.dataset.artFields=String(landscapeMosaic.fields);host.dataset.artForest=String(landscapeMosaic.trees);
 // Audit lines expose the existing source-derived route and the displaced game route without moving the pawn or trains.
 host.dataset.hengchunRoadReferences=JSON.stringify({parts:hengchunReferences.map(({name,component,points})=>({name,component,vertices:points.length})),missingConnections:HENGCHUN_ROAD_RECEIPT.missingConnections,countyRoutes:HENGCHUN_ROAD_RECEIPT.countyRoutes});
 // Use actual existing visual widths, not the much larger gameplay collision
 // reserve. Never assume a crossing with existing roads is at grade.
 const existingRoadClear=makeRouteClearance([{points:railwayPoints,halfWidth:TRANSPORT_STYLE.railDeckFull/2,buffer:.04},...finishedRoads.map((points,i)=>({points,halfWidth:TRANSPORT_STYLE.roadFull/2,buffer:.04})),{points:dryTail,halfWidth:TRANSPORT_STYLE.roadFull/2,buffer:.04}]);
 const roadPlans=[],buildingRoadClearance=sourceBuildingRoadClearance(harborSource.footprints,reserved);
 const buildingPolygonClear=ring=>buildingRoadClearance.polygonReasons(ring).length===0;
 const sourceClear=(x,z,r,sites=reserved,buildings=buildingRoadClearance)=>landAt(x,z)==='main'&&!plotWet(x,z)&&!hydroCorridors.some(c=>c(x,z,r))&&existingRoadClear([x,z],r)&&originalArt.footprints.every(f=>!buildings.blocks(f,x,z,r))&&sites.every(f=>!buildings.blocks(f,x,z,r));
 const sourceClearanceClasses=(x,z,r,sites=reserved)=>{const reasons=[];if(landAt(x,z)!=='main'||plotWet(x,z))reasons.push('water-or-outside-land');if(hydroCorridors.some(c=>c(x,z,r)))reasons.push('river-corridor');if(!existingRoadClear([x,z],r))reasons.push('existing-road-or-rail');if(originalArt.footprints.some(f=>buildingRoadClearance.blocks(f,x,z,r)))reasons.push('existing-object');if(sites.some(f=>buildingRoadClearance.blocks(f,x,z,r)))reasons.push('reserved-site');return reasons;};
 const roadDefaults={heightAt,refineClearance:3,onPlan:p=>roadPlans.push(p),classifyClearance:sourceClearanceClasses,clear:sourceClear,clearPolygon:buildingPolygonClear,classifyPolygon:buildingRoadClearance.polygonReasons};
 // Limit the tighter station envelope to Highway 27, including its gap diagnostics.
 const pt27Sites=reserved.map(site=>{
  if(site===stationSite)return {...site,radius:1.20};
  if(site.point===villagePos&&Number.isFinite(villageRoadRadius)&&villageRoadRadius>0)
   return {...site,radius:villageRoadRadius};
  return site;
 });
 const pt27Checks=sourceBuildingRoadClearance(harborSource.footprints,pt27Sites,frontages.margins);
 const liucuoPlan=liucuo(geo,referencePaths.find(w=>w.route===27).points,frontages.widthAt);
 let liucuoDeck=null;
 const pt27Options={...roadDefaults,onPlan:p=>{liucuoDeck=liucuoPlan?.split(p.result);roadPlans.push(p);},
  widthAt:liucuoPlan?.widthAt??frontages.widthAt,liftAt:frontages.liftAt,clear:(x,z,r)=>sourceClear(x,z,r,pt27Sites,pt27Checks),
  classifyClearance:(x,z,r)=>sourceClearanceClasses(x,z,r,pt27Sites),
  clearPolygon:p=>!pt27Checks.polygonReasons(p).length,classifyPolygon:pt27Checks.polygonReasons,onSurface:frontages.inspect};
 // V5.96 hourly :51 (U27): the 恆春 台26 supplements continue the drawn
 // 台26 ribbon (道路連續表面), but were drawn in the lighter source-road grey,
 // so the 鵝鑾鼻 seam read as two different roads butted together. Art only:
 // mount them as their own surface in the ribbon's asphalt / shoulder colours.
 const sourceRoadStats=[...mountSourceRoads(sc,referencePaths,{...roadDefaults,color:'#6d6f6b',edgeColor:'#d6cdb0',forWay:name=>name==='台27線'?pt27Options:roadDefaults}),...mountSourceRoads(sc,hengchunSurfaces,{...roadDefaults,color:'#434d52',edgeColor:'#b4aa96'})];
 host.dataset.pt27Frontages=JSON.stringify(frontages.receipt());
 host.dataset.extraProvincial=JSON.stringify(EXTRA_PROVINCIAL.map(({name,route,lengthM,maxSampleDeviationM,points,status})=>({name,route,lengthM,maxSampleDeviationM,points:points.length,status})));
 host.dataset.sourceRoadSurfaces=JSON.stringify(sourceRoadStats.filter(v=>!hengchunReferences.some(h=>h.name===v.name)));
 host.dataset.hengchunRoadSurfaces=JSON.stringify(sourceRoadStats.filter(v=>hengchunReferences.some(h=>h.name===v.name)));
 // Only explicitly surface-classified source edges can become terrain-fit
 // decorative pavement. Unknown structures remain independent overview symbols.
 const provincialClear=makeRouteClearance([...referencePaths,...hengchunSurfaces].map(p=>({points:p.points,halfWidth:p.halfWidth,buffer:.04})));
 const acceptedNational=[];
 const nationalClearanceClasses=(x,z,r)=>{const reasons=sourceClearanceClasses(x,z,r);if(!provincialClear([x,z],r))reasons.push('provincial-source');return reasons;};
 // Retain the NLSC ground feasibility ledger, without drawing a second road below the viaduct.
 const nationalGround=mountSourceRoads(sc,nationalSelection.paths,{analysisOnly:true,heightAt,maxGrade:.12,maxCrossSlope:.20,refineClearance:3,onPlan:p=>roadPlans.push(p),color:'#656b6b',meshName:'國道3號地表分類縮景（非實測標高）',onAccepted:s=>acceptedNational.push(s),classifyClearance:nationalClearanceClasses,clear:(x,z,r)=>sourceClear(x,z,r)&&provincialClear([x,z],r),clearPolygon:buildingPolygonClear,classifyPolygon:buildingRoadClearance.polygonReasons});
 // Screen the bay independently. Never pave tagged bridges or join separate ways.
 const nationalClear=makeRouteClearance(nationalSelection.paths.map(p=>({...p,buffer:.04})));
 const bayGuard=bayApproachGuard({reserved,trigger:bayTrigger,buildings:harborSource.footprints,bay:bayLand,visitor:visitorRing});
 const tieReceipts=[],bridgeLinks=[];
 const deckPlan=elevatedPlan(expresswayPaths,heightAt,provincialSeats(sc,expresswayPaths,heightAt));
 const deckFree=deckClearance(deckPlan,heightAt);
 const bayContacts=bayContactPaths(bayRoads,geo);
 const bayOptions={
  deckTie:input=>{
   const tie=deckTie({...input,bay:bayLand,geo,heightAt,
    clear:(x,z,r)=>sourceClear(x,z,r,bayGuard.sites)&&provincialClear([x,z],r)&&nationalClear([x,z],r),
    polygonSafe:poly=>bayGuard.polygonReasons(poly).every(reason=>reason==='reserved-site:bay-deck')});
   if(tie)bridgeLinks.push(tie);
   if(tie)tieReceipts.push({way:tie.id,bridge:tie.bridgeId,span:tie.span,cap:tie.cap});
   return tie;
  },
  heightAt,refineClearance:3,onPlan:p=>roadPlans.push(p),
  clear:(x,z,r)=>sourceClear(x,z,r,bayGuard.sites)&&provincialClear([x,z],r)&&nationalClear([x,z],r)&&!bayLand.withinDeck(x,z),
  clearPolygon:ring=>!bayGuard.polygonReasons(ring).length,classifyPolygon:bayGuard.polygonReasons,
  classifyClearance:(x,z,r)=>[...sourceClearanceClasses(x,z,r,bayGuard.sites),...(!provincialClear([x,z],r)?['provincial-source']:[]),...(!nationalClear([x,z],r)?['national-road']:[]),...(bayLand.withinDeck(x,z)?['bay-deck']:[])]
 };
 const terminalJoin=name=>{
  const way=/(?: OSM )(1014326535|308058455|1014326536)$/.test(name)?1539475214:
   / OSM (1014326538|1014326537)$/.test(name)?1539475215:null;
  if(!way)return null;
  const n=deckPlan.terminals.find(n=>n.terminal===(way===1539475214?1826935059:8226862348));
  return n&&Math.abs(n.y-n.ground-.052)<1e-7?{way,p:n.p}:null;
 };
 const parallel=parallelShoulder(sc.children.filter(m=>m.name==='道路連續表面-shoulder'),geo);
 const otherRoadsClear=makeRouteClearance([
  {points:railwayPoints,halfWidth:TRANSPORT_STYLE.railDeckFull/2,buffer:.04},
  {points:dryTail,halfWidth:TRANSPORT_STYLE.roadFull/2,buffer:.04},
  ...finishedRoads.flatMap((points,i)=>roads[i].name.startsWith('台17線')?[]:[{points,halfWidth:TRANSPORT_STYLE.roadFull/2,buffer:.04}])]);
 const bayStats=mountSourceRoads(sc,bayRoads,{...bayOptions,forWay:name=>{
  if(parallel&&/ OSM (539567262|171702744)$/.test(name)){
   const reasons=(x,z,r)=>bayOptions.classifyClearance(x,z,r).filter(k=>
    k!=='existing-road-or-rail'||!parallel.inside(x,z)||!otherRoadsClear([x,z],r));
   return {...bayOptions,clear:(x,z,r)=>!reasons(x,z,r).length,classifyClearance:reasons,
    clearPolygon:ring=>bayOptions.clearPolygon(ring)&&parallel.clear(ring),
    classifyPolygon:ring=>[...bayOptions.classifyPolygon(ring),...(parallel.clear(ring)?[]:['road-shoulder'])]};
  }
  if(!bayUnderpass(name)&&!bayContacts.some(p=>p.name===name))return bayOptions;
  const join=terminalJoin(name);
  const fits=(x,z,r)=>deckFree(x,z,join ? .004 : r,join);
  return {...bayOptions,clear:(x,z,r)=>sourceClear(x,z,r,bayGuard.sites)&&provincialClear([x,z],r)&&fits(x,z,r)&&!bayLand.withinDeck(x,z),
   classifyClearance:(x,z,r)=>bayOptions.classifyClearance(x,z,r).filter(k=>k!=='national-road'||!fits(x,z,r))};
 }});

 // Test the highest possible parapet, including camber, against the underside.
 const bridgeFree=deckClearance(deckPlan,(x,z)=>heightAt(x,z)+.012+.009);
 const bayBridges=[
  ['sankong','鵬灣大道三孔橋'],['first','鵬灣大道一段橋梁'],['sixth','鵬灣大道六段橋梁'],
  ['ringEast','環灣道路東側雙橋']
 ].map(([key,label])=>{
  const decks=bayCrossing(key,roadPlans,geo,heightAt,(x,z,r,id)=>
   sourceClearanceClasses(x,z,r,bayGuard.sites).every(k=>k==='water-or-outside-land'||k==='river-corridor')&&
   provincialClear([x,z],r)&&(key==='ringEast'?bridgeFree(x,z,r,terminalJoin('bridge OSM '+id)):nationalClear([x,z],r)));
  return {key,label,title:label+'（橋高示意）',decks:decks??[]};
 });
 const allDecks=bayBridges.flatMap(b=>b.decks);
 const channel=sixthChannel(geo);
 const channelFaces=T.ShapeUtils.triangulateShape(channel.map(p=>new T.Vector2(...p)),[]);
 if(bayBridges.find(b=>b.key==='sixth').decks.length===2&&channelFaces.length===channel.length-2){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(channel.flatMap(([x,z])=>[x,heightAt(x,z)+.007,z]),3));
  g.setIndex(channelFaces.flat());g.computeVertexNormals();
  const water=new T.Mesh(g,new T.MeshBasicMaterial({color:'#69babe',side:T.DoubleSide}));
  water.name='鵬灣大道六段｜橋下水域 OSM 1273953910';sc.add(water);
  host.dataset.sixthChannel=String(channelFaces.length);
 }
 const pavilion=yingxia(geo,heightAt);
 const pump=linbianPump(geo,heightAt);
 const cycleLink=bayCycleLink(geo,heightAt);
 const walk=wetlandWalk(geo,heightAt,cycleLink,allDecks,bayLand.water);
 const access=walk&&intakeAccess(geo,heightAt,walk.intakeSite.loop,cycleLink,roadPlans);
 if(pavilion&&host.dataset.sixthChannel){
  const vertices=[],colors=[];
  const cycleFaces=[];
  if(cycleLink){
   const ring=cycleBasin(geo);
   const triangles=T.ShapeUtils.triangulateShape(ring.map(p=>new T.Vector2(...p)),[]);
   for(const tri of triangles)cycleFaces.push([0x94b5a2,...tri.map(i=>{
    const [x,z]=ring[i];return [x,heightAt(x,z)+.005,z];
   })]);
   cycleFaces.push(...cycleLink.faces);
   if(walk){
    cycleFaces.push(...walk.faces);
    if(access){
     cycleFaces.push(...access.faces);
     host.dataset.intakeAccess=JSON.stringify(access.strips.map(s=>s[1]));
    }
    const areas=[];
    for(const {id,ring} of walk.basins){
     const tris=T.ShapeUtils.triangulateShape(ring.map(p=>new T.Vector2(...p)),[]);
     for(const tri of tris)cycleFaces.push([0x4b9e99,...tri.map(i=>{
      const [x,z]=ring[i];return [x,heightAt(x,z)+.005,z];
     })]);
     areas.push({id,vertices:ring.length,triangles:tris.length});
    }
    const {pond,loop,short}=walk.intakeSite;
    const pondTris=T.ShapeUtils.triangulateShape(pond.map(p=>new T.Vector2(...p)),[]);
    for(const tri of pondTris)cycleFaces.push([0x489a9a,...tri.map(i=>{
     const [x,z]=pond[i];return [x,heightAt(x,z)+.006,z];
    })]);
    host.dataset.intakeSite=JSON.stringify({id:887892474,faces:pondTris.length,
     points:loop.length,wetPoints:loop.filter(p=>bayLand.water(...p)).length,bridge:short.length});
    host.dataset.wetlandPaths=JSON.stringify({links:walk.links.map(l=>l.id),areas,dryFraction:walk.links.find(l=>l.id===1028558094)?.dryFraction});
    host.dataset.wetlandWalk=JSON.stringify({way:971256813,gaps:walk.gaps,faces:walk.faces.length});
   }
   host.dataset.bayCycleLink=JSON.stringify({way:1274413048,length:cycleLink.length,sections:cycleLink.rows.length,basinFaces:triangles.length});
  }
  for(const [color,...triangle] of [...pavilion.faces,...(pump?.faces??[]),...cycleFaces]){
   const rgb=new T.Color(color).toArray();
   vertices.push(...triangle.flat());colors.push(...rgb,...rgb,...rgb);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.92}));
  mesh.name='映霞橋亭與林邊抽水站';sc.add(mesh);
  if(pump)host.dataset.linbianPump=JSON.stringify({site:646139558,axis:646139557,faces:pump.faces.length});
  host.dataset.yingxia=JSON.stringify({way:651983167,length:pavilion.len,faces:pavilion.faces.length});
 }
 if(allDecks.length){
  const {asphalt,concrete}=bridgeFaces(allDecks);
  for(const [coords,color] of [[asphalt,'#777a76'],[concrete,'#d9d6bd']]){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(coords,3));g.computeVertexNormals();
   const mesh=new T.Mesh(g,new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.94}));
   mesh.name='鵬灣大道｜三孔橋及東側橋梁';sc.add(mesh);
  }
 }
 const bridgeSummary=({id,length,rows})=>({id,length,sections:rows.length});
 host.dataset.sankong=JSON.stringify(bayBridges[0].decks.map(bridgeSummary));
 host.dataset.eastBridges=JSON.stringify(bayBridges.slice(1).flatMap(b=>b.decks.map(bridgeSummary)));
 const visitor=visitorPlan(visitorRing,bayLand,(x,z,r)=>sourceClear(x,z,r,bayGuard.sites)&&
  dryPlotFootprint(x,z,r,plotWet,hydroCorridors)&&bayClear([x,z],r)&&provincialClear([x,z],r)&&nationalClear([x,z],r),heightAt);
 if(visitor){
  addVisitorCenter(sc,visitorRing,visitor);
  originalArt.footprints.push({x:visitor.point[0],z:visitor.point[1],radius:visitor.radius});
 }
 host.dataset.qingzhouVisitor=JSON.stringify({id:641918269,placed:!!visitor,plan:visitor,illustrativeHeight:true});
 const bands=countyBay.frameReceipt.medianClearance>0&&bridgeBands(bridgeLinks,geo,countyBay.deckTriangles);
 if(bands){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(bands.flat(2),3));
  const paint=new T.Mesh(g,new T.MeshBasicMaterial({color:0xdad7bf,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1}));
  paint.name='鵬灣跨海大橋｜雙向引坡與橋面標線（示意）';sc.add(paint);
  const linked=bayStats.filter(r=>bridgeLinks.some(t=>r.name.endsWith(' OSM '+t.id))&&r.pending===1);
  host.dataset.bayBridgeBands=JSON.stringify({faces:bands.length,linked:linked.length,
   groundOnlyPending:bayStats.reduce((n,r)=>n+r.pending,0),
   pendingAfterTies:bayStats.reduce((n,r)=>n+r.pending,0)-linked.length});
 }
 host.dataset.bayDeckTies=JSON.stringify(tieReceipts);
 if(parallel)host.dataset.bayParallel=JSON.stringify(parallel.receipt());
 host.dataset.bayRoadSurfaces=JSON.stringify(bayStats);
 host.dataset.national3Ground=JSON.stringify({...summarizeNationalGround(nationalSelection,nationalGround),rendered:false});
 // Surface streets at actual ramp nodes. Do not extend a rejected strip
 // through an existing object, road, river, or steep slope.
 const streetPlans=[];
 const surfaceClear=makeRouteClearance([...referencePaths,...hengchunSurfaces]
  .filter(p=>!(p.route===88&&p.status==='horizontal-reference-only')).map(p=>({...p,buffer:.04})));
 const streetPavementFree=(x,z,r)=>surfaceClear([x,z],r)&&(provincialClear([x,z],r)||deckFree(x,z,r));
 const junction=bayJunction(localStreets,bayContacts,sc.children.filter(m=>m.name==='道路連續表面-asphalt'),heightAt);
 const streetOptions={onPlan:p=>streetPlans.push(p),
  heightAt,refineClearance:3,clearPolygon:buildingPolygonClear,
  clear:(x,z,r)=>sourceClear(x,z,r)&&streetPavementFree(x,z,r)&&bayClear([x,z],r),
  classifyClearance:(x,z,r)=>[...sourceClearanceClasses(x,z,r),...(!streetPavementFree(x,z,r)?['provincial-source']:[]),...(!bayClear([x,z],r)?['bay-road']:[])],classifyPolygon:buildingRoadClearance.polygonReasons
 };
 const crossingFaces=[];
 const crossing=kandingCrossings(localStreets,railwayPoints,TRANSPORT_STYLE.railScale);
 const roadsOnly=makeRouteClearance([...finishedRoads,dryTail].map(points=>({points,halfWidth:TRANSPORT_STYLE.roadFull/2,buffer:.04})));
 // V5.96 hourly (U19): a short one-way connector that runs entirely inside
 // its sibling carriageway (潮州路 OSM 1500761358 under 121941552 at the 台1
 // 東港溪 bridge, 0.03–0.04 apart with .068-wide strips) was drawn as a fan of
 // overlapping short strips plus join shards on the highway. Skip drawing such
 // fully covered connectors (art only; source ways and their points untouched).
 const segDist=(p,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],L=dx*dx+dz*dz,t=L>0?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/L)):0;return Math.hypot(p[0]-a[0]-dx*t,p[1]-a[1]-dz*t);};
 const lineDist=(p,pts)=>{let d=Infinity;for(let i=1;i<pts.length;i++)d=Math.min(d,segDist(p,pts[i-1],pts[i]));return d;};
 const coveredConnectors=ways=>{const base=w=>String(w.name).replace(/ OSM \d+$/,''),len=pts=>pts.reduce((s,p,i)=>i?s+Math.hypot(p[0]-pts[i-1][0],p[1]-pts[i-1][1]):0,0);const skip=new Set();for(const w of ways){const pts=w.points;if(w.bridge||!(pts?.length>2)||len(pts)>.3)continue;if(ways.some(o=>o!==w&&!skip.has(o)&&base(o)===base(w)&&o.points?.length>1&&len(o.points)>len(pts)&&pts.every(p=>lineDist(p,o.points)<(o.drawHalfWidth??o.halfWidth??.03)*1.5)))skip.add(w);}const out=ways.filter(w=>!skip.has(w));out.skipped=[...skip].map(w=>w.name);return out;};
// V5.96 hourly :11 (U69): plan each street-end link before the streets are
// drawn, so a street whose link rounds the corner from a point back on the
// street (保香路 at 萬丹交流道) stops its own surface there instead of running on
// to the old end as a hooked stub with a square raised end. Same link rules.
 const streetEndAll=[...localStreets,...bayRoads,...referencePaths,...hengchunSurfaces,...expresswayPaths,...roads],all=streetEndAll;
  const nearest=(p,skip)=>{let best=null;for(const w of all){if(w===skip||expresswayPaths.includes(w)&&w.route!=='ramp')continue;const line=w.points;for(let k=1;k<line.length;k++){const a=line[k-1],b=line[k],dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz,t=l>0?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/l)):0,q=[a[0]+dx*t,a[1]+dz*t],d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(!best||d<best.distance)best={point:q,distance:d,way:w};}}return best;};
 const planStreetEndLink=(w,end,prev)=>{
   const local=localStreets.includes(w);
   // V5.96 manual pass: first look straight ahead along the street (up to 3
   // units) and continue it to the road it would meet; only failing that, link
   // sideways to a road close by (1.0, was 3.5). Long sideways links drew big
   // triangles of invented road beside interchanges.
   const fdl=Math.hypot(end[0]-prev[0],end[1]-prev[1])||1,fu=[(end[0]-prev[0])/fdl,(end[1]-prev[1])/fdl];
   let ahead3=null;for(const v of all){if(v===w||expresswayPaths.includes(v)&&v.route!=='ramp')continue;const line=v.points;for(let k=1;k<line.length;k++){const a=line[k-1],b=line[k],dd=[b[0]-a[0],b[1]-a[1]],den=fu[0]*dd[1]-fu[1]*dd[0];if(Math.abs(den)<1e-9)continue;const t=((a[0]-end[0])*dd[1]-(a[1]-end[1])*dd[0])/den,uu=((a[0]-end[0])*fu[1]-(a[1]-end[1])*fu[0])/den;if(t>.04&&t<3&&uu>=0&&uu<=1&&(!ahead3||t<ahead3.distance))ahead3={distance:t,point:[end[0]+fu[0]*t,end[1]+fu[1]*t],way:v};}}
   const near=nearest(end,w);if(near&&near.distance<.06)return null;
   const hit=near&&near.distance<=(local?1:.8)&&!(expresswayPaths.includes(near.way)&&near.way.route!=='ramp')?(ahead3&&ahead3.distance<near.distance*1.6?ahead3:near):ahead3;
   if(!hit)return null;
   // Leave in the street's own direction, then bend onto the nearest road —
   // only when the road lies ahead; otherwise a straight link (a curve that
   // must turn back drew a loop beside interchanges).
   const dir=[end[0]-prev[0],end[1]-prev[1]],dl=Math.hypot(...dir)||1,toHit=[(hit.point[0]-end[0])/hit.distance,(hit.point[1]-end[1])/hit.distance];
   const ahead=(dir[0]*toHit[0]+dir[1]*toHit[1])/dl,reach=ahead>.5?Math.min(hit.distance*.35*ahead,1.2):0;
   const ctrl=reach?[end[0]+dir[0]/dl*reach,end[1]+dir[1]/dl*reach]:[(end[0]+hit.point[0])/2,(end[1]+hit.point[1])/2];
   // V5.96 hourly: a straight link leaving the street end sideways drew a hard
   // right-angle corner (保香路 at 萬丹交流道). It now starts a little back on the
   // street and bends through the old end, so the corner is rounded.
   let start=end,bendAt=ctrl;
   if(!reach&&ahead>-.3&&ahead<.75){const line=end===w.points[0]?w.points:w.points.slice().reverse(),want=Math.min(.28,hit.distance*.9);let k=1,acc=0,bk=line[0];while(k<line.length){const sl=Math.hypot(line[k][0]-line[k-1][0],line[k][1]-line[k-1][1]);if(acc+sl>=want){const t=(want-acc)/(sl||1);bk=[line[k-1][0]+(line[k][0]-line[k-1][0])*t,line[k-1][1]+(line[k][1]-line[k-1][1])*t];break;}acc+=sl;bk=line[k];k++;}if(Math.hypot(bk[0]-end[0],bk[1]-end[1])>.08){start=bk;bendAt=end;}}
   return {local,hit,start,bendAt};
 };
 const cornerCuts=[],cornerCut=w=>{if(w.bridge||!(w.points?.length>2))return w;let pts=w.points;const len=q=>q.reduce((t,p,i)=>i?t+Math.hypot(p[0]-q[i-1][0],p[1]-q[i-1][1]):0,0);if(len(pts)<.8)return w;let cut=0;
  for(const head of [true,false]){const end=head?pts[0]:pts.at(-1),prev=head?pts[1]:pts.at(-2),pl=planStreetEndLink(w,end,prev);if(!pl||pl.start===end||String(pl.hit.way?.name).replace(/ OSM \d+$/,'')===String(w.name).replace(/ OSM \d+$/,''))continue;/* a U-turn onto its own other carriageway (屏75) keeps its old ends */
   const line=head?pts:pts.slice().reverse();let k=1;
   /* the link starts on the street; end the street's surface on that point */
   while(k<line.length&&segDist(pl.start,line[k-1],line[k])>1e-6)k++;if(k>=line.length)continue;
   const kept=[pl.start,...line.slice(k)].filter((p,i,q)=>!i||Math.hypot(p[0]-q[i-1][0],p[1]-q[i-1][1])>1e-6);if(kept.length<2)continue;pts=head?kept:kept.reverse();cut++;}
  if(cut)cornerCuts.push(w.name);return cut?{...w,points:pts}:w;};
 const mountedStreets=coveredConnectors(localStreets.map(w=>w.name===junction?.path.name?junction.path:cornerCut(w)));host.dataset.coveredStreetConnectors=JSON.stringify(mountedStreets.skipped);host.dataset.streetCornerCuts=JSON.stringify(cornerCuts);
 const streetStats=mountSourceRoads(sc,mountedStreets,{
  ...streetOptions,forWay:name=>{
   const profile=crossing?.forWay(name);
   if(profile)return {...streetOptions,step:.032,paintFilter:profile.paint,
    onSurface:patch=>{
     if(patch.vertices.some(([x,,z])=>profile.permits(x,z)))
      for(const triangle of patch.triangles)crossingFaces.push(triangle.map(i=>patch.vertices[i]));
    },
    heightAt:(x,z)=>heightAt(x,z)-profile.drop(x,z),
    clear:(x,z,r)=>streetOptions.clear(x,z,r)||(
     profile.permits(x,z)&&roadsOnly([x,z],r)&&deckFree(x,z,r)&&streetPavementFree(x,z,r)&&bayClear([x,z],r)&&
     sourceClearanceClasses(x,z,r).every(k=>k==='existing-road-or-rail'))};
   if(name!==junction?.path.name)return streetOptions;
   const otherBay=makeRouteClearance(bayRoads.filter(w=>!w.name.endsWith(' OSM 308058455')));
   const otherTransport=makeRouteClearance([{points:railwayPoints,halfWidth:TRANSPORT_STYLE.railDeckFull/2,buffer:.04},
    ...finishedRoads.flatMap((points,i)=>roads[i].name.startsWith('台17線')?[]:[{points,halfWidth:TRANSPORT_STYLE.roadFull/2,buffer:.04}])]);
   return {...streetOptions,heightAt:junction.heightAt,clear:(x,z,r)=>
    sourceClearanceClasses(x,z,r).every(k=>k==='existing-road-or-rail')&&otherTransport([x,z],r)&&
    streetPavementFree(x,z,r)&&otherBay([x,z],r)&&deckFree(x,z,r)};
  }
 });
 const crossingTop=triangleSupportIndex(crossingFaces);
 if(crossing)host.dataset.pt75Crossings=JSON.stringify(crossing.entries.map(({id,node,point,offset,probes})=>{
  const stats=streetStats.find(s=>s.name==='屏75 OSM '+id);
  return {id,node,offset,pending:stats.pendingLength,ground:heightAt(...point),contacts:probes.map(p=>({pavement:crossingTop(...p),railTop:built.railTop(...p)}))};
 }));
 // V5.96 manual (屏75平交道 close view): between the two carriageways the
 // ground drops away and the rails with a piece of ballast hung in mid-air
 // over the median. A low crossing bed (road-grey top, ballast sides) now
 // carries the rails across, just under the rail heads. Art only.
 if(crossing&&crossing.entries.length===2){
  const [p0,p1]=crossing.entries.map(e=>e.point),dx=p1[0]-p0[0],dz=p1[1]-p0[1],L=Math.hypot(dx,dz);
  if(L>.01&&L<.6){
   const top=crossing.pavement-.0009,mid=[(p0[0]+p1[0])/2,(p0[1]+p1[1])/2],foot=Math.min(...[p0,p1,mid].map(q=>heightAt(...q)||0))-.004;
   const side=new T.MeshStandardMaterial({color:'#8d887b',roughness:.95}),deck=new T.MeshStandardMaterial({color:'#777a76',roughness:.96});
   const bed=new T.Mesh(new T.BoxGeometry(.13,top-foot,L+.16),[side,side,deck,side,side,side]);
   bed.position.set(mid[0],(top+foot)/2,mid[1]);bed.rotation.y=Math.atan2(dx,dz);bed.name='屏75平交道軌道路基（美術示意）';bed.receiveShadow=true;sc.add(bed);
  }
 }
 if(liucuoDeck)host.dataset.liucuoDeck=JSON.stringify(liucuoDeck);
 const activeWater=crossingWater.filter(way=>way.bridges.every(id=>
  streetStats.some(w=>w.name.endsWith(' OSM '+id)&&w.shown>0&&!w.pending)));
 if(liucuoDeck)activeWater.push(shashe);
 const {positions:waterVertices,indices:waterIndices,receipts:crossingReceipts}=crossingStrips(activeWater,geo,heightAt);
 if(waterIndices.length){
  const g=new T.BufferGeometry(),colors=[],deep=new T.Color(0x64acb2),shallow=new T.Color(0x9ec8bb);
  for(let i=0;i<waterVertices.length/3;i++)(i%4===0||i%4===3?shallow:deep).toArray(colors,i*3);
  g.setAttribute('position',new T.Float32BufferAttribute(waterVertices,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.setIndex(waterIndices);
  const stream=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  stream.name=activeWater.map(w=>w.name).join('、')+'｜寬度與淺灘示意';sc.add(stream);
 }
 host.dataset.crossingWater=JSON.stringify(crossingReceipts);
 const ringLink=streetStats.find(s=>s.name===junction?.path.name);
 host.dataset.bayJunction=JSON.stringify(junction?{...junction.receipt,shown:ringLink.shownLength,pending:ringLink.pendingLength}:null);
 host.dataset.junctionStreets=JSON.stringify(streetStats.map(({name,shown,sourceLength,shownLength,pendingLength,bridgedGaps,bridgedLength})=>({name,shown,sourceLength,shownLength,pendingLength,bridgedGaps,bridgedLength})));
 const streetClear=makeRouteClearance(localStreets);
 // Art continuity: a source street whose end stops short of the network (for
 // example beside an interchange) is led by a short low slab to the nearest
 // other drawn road. Source geometry and ledgers are unchanged; links are listed.
 {
  const all=streetEndAll;
  const links=[],paths=[];
  for(const w of [...localStreets,...referencePaths,...hengchunSurfaces])for(const [end,prev] of [[w.points[0],w.points[1]],[w.points.at(-1),w.points.at(-2)]]){
   if(!prev)continue;
   const plan=planStreetEndLink(w,end,prev);if(!plan)continue;const {local,hit,start,bendAt}=plan;
   const curve=new T.QuadraticBezierCurve3(new T.Vector3(start[0],0,start[1]),new T.Vector3(bendAt[0],0,bendAt[1]),new T.Vector3(hit.point[0],0,hit.point[1]));
   // V5.96 hourly (U23): the link used to run on to the target's centre line,
   // so a shallow link lay over the target as a lighter patch (鵝鑾鼻 台26).
   // Its tail now stops once it is well inside the target road's own surface.
   let linkPts=curve.getSpacedPoints(Math.max(4,Math.ceil(hit.distance/.1))).map(v=>[v.x,v.z]);
   {const tw=hit.way,inside=Math.max(.02,.55*(tw.drawHalfWidth??tw.halfWidth??.04)),dTo=q=>{let m=Infinity;const L=tw.points;for(let k=1;k<L.length;k++){const a=L[k-1],c=L[k],dx=c[0]-a[0],dz=c[1]-a[1],l=dx*dx+dz*dz,t=l>0?Math.max(0,Math.min(1,((q[0]-a[0])*dx+(q[1]-a[1])*dz)/l)):0;m=Math.min(m,Math.hypot(a[0]+dx*t-q[0],a[1]+dz*t-q[1]));}return m;};
    let k=linkPts.length-1;while(k>2&&dTo(linkPts[k-1])<inside)k--;
    if(dTo(linkPts[k-1])>=inside){const a=linkPts[k-1],c=linkPts[k];let lo=0,hi=1;for(let it=0;it<20;it++){const m=(lo+hi)/2;dTo([a[0]+(c[0]-a[0])*m,a[1]+(c[1]-a[1])*m])<inside?hi=m:lo=m;}linkPts=[...linkPts.slice(0,k),[a[0]+(c[0]-a[0])*hi,a[1]+(c[1]-a[1])*hi]];}}
   paths.push({name:w.name+'｜銜接（示意）',halfWidth:.016,drawHalfWidth:local?(w.drawHalfWidth??.034):Math.min(.06,w.drawHalfWidth??w.halfWidth??.04),points:linkPts});
   links.push({street:w.name,length:+hit.distance.toFixed(3)});
  }
  if(paths.length){const st=mountSourceRoads(sc,paths,{heightAt,clear:(x,z)=>landAt(x,z)==='main'&&!gaoping.inWater(x,z),maxGrade:.6,maxCrossSlope:1,refineClearance:2,color:'#777a76',meshName:'地方道路斷頭銜接（美術示意，非來源線形）'});links.forEach((l,k)=>{l.shown=+st[k].shownLength.toFixed(2);});}
  host.dataset.streetEndLinks=JSON.stringify(links);
  // V5.96 hourly: carriageways that close into a V and stop in the fields (南州交流道聯絡道 / 勝利路) are led on to the nearest drawn road ahead.
  {const tipClear=(x,z)=>landAt(x,z)==='main'&&!gaoping.inWater(x,z),tips=networkTipLinks([...localStreets,...referencePaths,...hengchunSurfaces],all.filter(w=>!expresswayPaths.includes(w)||w.route==='ramp'),{clear:tipClear});if(tips.length)mountSourceRoads(sc,tips,{heightAt,clear:tipClear,maxGrade:.6,maxCrossSlope:1,refineClearance:2,color:'#777a76',meshName:'地方道路網端銜接（美術示意，非來源線形）'});host.dataset.networkTipLinks=JSON.stringify(tips.map(({points,...t})=>t));}
  // V5.96 hourly (U1): a street stopping in the fields straight toward a nearby station (勝利路 → 南州站) is led on to the station forecourt.
  {const tipClear=(x,z)=>landAt(x,z)==='main'&&!gaoping.inWater(x,z),toStations=stationApproachLinks(localStreets,stationModels.filter(s=>s.point),all,{clear:tipClear});if(toStations.length)mountSourceRoads(sc,toStations,{heightAt,clear:tipClear,maxGrade:.6,maxCrossSlope:1,refineClearance:2,color:'#777a76',meshName:'地方道路往車站銜接（美術示意，非來源線形）'});host.dataset.stationApproachLinks=JSON.stringify(toStations.map(({points,...t})=>t));}
 }


 // V5.96 continuity: a street/ramp cluster that touches no other modelled road
 // (the 里港 interchange) is led to the nearest provincial or arterial road by
 // an illustrative terrain-draped link road. Listed in islandRoadLinks.
 {
  const all=[...localStreets,...bayRoads,...referencePaths,...hengchunSurfaces,...expresswayPaths,...roads],n=all.length,parent=all.map((_,i)=>i),find=i=>parent[i]===i?i:(parent[i]=find(parent[i]));
  const box=w=>w.__bb??=w.points.reduce((b,p)=>[Math.min(b[0],p[0]),Math.min(b[1],p[1]),Math.max(b[2],p[0]),Math.max(b[3],p[1])],[1e9,1e9,-1e9,-1e9]);
  const near=(p,l)=>{let best={d:Infinity};for(let i=1;i<l.length;i++){const a=l[i-1],b=l[i],dx=b[0]-a[0],dz=b[1]-a[1],L=dx*dx+dz*dz,t=L>0?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/L)):0,q=[a[0]+dx*t,a[1]+dz*t],d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(d<best.d)best={d,q};}return best;};
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const A=box(all[i]),B=box(all[j]);if(A[0]>B[2]+.1||B[0]>A[2]+.1||A[1]>B[3]+.1||B[1]>A[3]+.1)continue;if(all[i].points.some(p=>near(p,all[j].points).d<.06)||all[j].points.some(p=>near(p,all[i].points).d<.06))parent[find(i)]=find(j);}
  const groups=new Map();all.forEach((w,i)=>{const r=find(i);if(!groups.has(r))groups.set(r,[]);groups.get(r).push(w);});
  const main=[...groups.values()].sort((a,b)=>b.length-a.length)[0],targets=main.filter(w=>referencePaths.includes(w)||roads.includes(w)||localStreets.includes(w));
  const links=[],paths=[];
  for(const g of groups.values()){
   if(g===main||!g.some(w=>localStreets.includes(w)))continue;
   let best=null;for(const w of g.filter(w=>localStreets.includes(w)))for(const p of w.points)for(const t of targets){const h=near(p,t.points);if(!best||h.d<best.d)best={d:h.d,from:p,to:h.q,target:t.name};}
   if(!best||best.d>25)continue;
   const dx=best.to[0]-best.from[0],dz=best.to[1]-best.from[1],len=best.d,bend=Math.min(1.2,len*.08);
   const curve=new T.QuadraticBezierCurve3(new T.Vector3(best.from[0],0,best.from[1]),new T.Vector3(best.from[0]+dx/2-dz/len*bend,0,best.from[1]+dz/2+dx/len*bend),new T.Vector3(best.to[0],0,best.to[1]));
   paths.push({name:'交流道連絡道（示意，'+g.find(w=>localStreets.includes(w)).name.replace(/ OSM.*/,'')+'→'+best.target+'）',halfWidth:.016,drawHalfWidth:.034,points:curve.getSpacedPoints(Math.max(8,Math.ceil(len/.15))).map(v=>[v.x,v.z])});
   links.push({from:best.from.map(v=>+v.toFixed(2)),to:best.to.map(v=>+v.toFixed(2)),length:+len.toFixed(2),target:best.target});
  }
  if(paths.length){const stats=mountSourceRoads(sc,paths,{heightAt,clear:(x,z)=>landAt(x,z)==='main'&&!gaoping.inWater(x,z),maxGrade:.6,maxCrossSlope:1,refineClearance:2,color:'#777a76',meshName:'交流道連絡道（示意路面，非來源線形）'});links.forEach((l,i)=>Object.assign(l,{shown:+stats[i].shownLength.toFixed(2),pending:+stats[i].pendingLength.toFixed(2)}));}
  host.dataset.islandRoadLinks=JSON.stringify(links);
 }
 const drawnRoadLines=[...localStreets,...bayRoads,...referencePaths,...hengchunSurfaces,...roads].map(w=>Object.assign(w.points.slice(),{hw:/台88|台24/.test(w.name||'')?0:w.drawHalfWidth??w.halfWidth??.072})/* hw 0: elevated or undrawn line, never pushes a ramp aside */);
 const nearestDrawnRoad=p=>{let best=null;for(const line of drawnRoadLines)for(let k=1;k<line.length;k++){const a=line[k-1],b=line[k],dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz,t=l>0?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/l)):0,q=[a[0]+dx*t,a[1]+dz*t],d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(!best||d<best.distance)best={point:q,distance:d,hw:line.hw};}return best;};
 host.dataset.expressways=JSON.stringify(mountExpressways(sc,expresswayPaths,heightAt,(x,z,r)=>
  allDecks.every(d=>d.rows.every(row=>Math.hypot(row[1][0]-x,row[1][2]-z)>r+.024))&&
  streetClear([x,z],r)&&sourceClear(x,z,r)&&provincialClear([x,z],r)&&bayClear([x,z],r)&&dryPlotFootprint(x,z,r,plotWet,hydroCorridors),streetContacts([...localStreets,...bayContacts],[...streetPlans,...roadPlans.filter(p=>bayContacts.some(b=>b.name===p.name))]),deckPlan,nearestDrawnRoad));
 host.dataset.sourceBuildingRoadClearance=JSON.stringify(buildingRoadClearance.audit());host.dataset.sourceRoadGapLedger=JSON.stringify(geographicRoadGapLedger(roadPlans,geo));
 host.dataset.sourceRoadSurfaceDetail=JSON.stringify({mode:'source-strip-midpoint-drape-and-clearance-ledger',routes:[...sourceRoadStats,...nationalGround,...bayStats].map(({name,shown,pendingLength,drape,obstructions,turnSupport})=>({name,shown,pendingLength,drape,obstructions,turnSupport}))});
 const coverRoadPaths=[...protection,...localStreets,...expresswayPaths,...acceptedNational,...bayRoads,...[...referencePaths,...hengchunSurfaces].map(p=>({points:p.points,halfWidth:.14,buffer:.14}))];
 const coverRoadClear=makeRouteClearance(coverRoadPaths);
 // Source pond outlines can lie beside a road even inside its much wider game
 // reservation. Query every rendered road layer, keeping the existing .025
 // clearance and all non-main-road reservations. Other scenery keeps the old guard.
 const mappedMainRoads=new Set(routes.slice(1,roads.length+1));
 const mappedRoadMesh=renderedMainRoadClearance(sc);
 const mappedOtherTransport=makeRouteClearance(coverRoadPaths.filter(p=>!mappedMainRoads.has(p)));
 const mappedTransportClear=sourcePondTransportClearance({legacyClear:coverRoadClear,otherClear:mappedOtherTransport,roadMesh:mappedRoadMesh});
 host.dataset.mappedPondRoadClearance=JSON.stringify({...mappedRoadMesh.receipt,scope:'source-pond-only',replacedMainRoadReservations:mappedMainRoads.size,preservedOtherRoutes:coverRoadPaths.length-mappedMainRoads.size,margin:.025,legacySceneryGuardUnchanged:true});
 const mappedPondBlocker=sourcePondBlocker({transportClear:mappedTransportClear,dryClear:(x,z,r)=>dryPlotFootprint(x,z,r,plotWet,hydroCorridors),footprints:originalArt.footprints,reserved});
 const mappedWater=mountMappedPonds(sc,{geo,landAt,heightAt,clear:(x,z,r)=>mappedPondBlocker(x,z,r)===null,diagnose:mappedPondBlocker});
 const {footprints:mappedFootprints,setSeconds:setPondSeconds,...mappedReceipt}=mappedWater;originalArt.footprints.push(...mappedFootprints);host.dataset.mappedPonds=JSON.stringify(mappedReceipt);
 const coverArt=instanceCull.capture('landcover-scenery',()=>staticRender.capture('landcover-scenery',()=>mountCoverScenery(sc,worldcover,{geo,heightAt,landAt,townAt,mobile:mobileArt,clear:(x,z,r)=>
  coverRoadClear([x,z],r+.10)&&
  dryPlotFootprint(x,z,r,plotWet,hydroCorridors)&&
  originalArt.footprints.every(f=>Math.hypot(x-f.x,z-f.z)>r+f.radius+.12)&&reserved.every(f=>Math.hypot(x-f.point[0],z-f.point[1])>r+f.radius+.15)})));
 originalArt.footprints.push(...coverArt.footprints);
 // Keep illustrative WorldCover water tiles off the mapped paths.
 const walkClear=walk?makeRouteClearance([...(access?[access.points]:[]),walk.path,walk.branch,walk.intakeSite.loop,walk.intakeSite.cross,walk.intakeSite.short,...walk.links.map(l=>l.points)].map(points=>({points,halfWidth:.003,buffer:.01}))):()=>true;
 host.dataset.inlandLakes=JSON.stringify(staticRender.capture('inland-lakes',()=>mountInlandLakes(sc,worldcover,inlandLakes,{geo,heightAt})));
 const coastalWater=mountCoastalWaterArt(sc,worldcover,{geo,townAt,landAt,heightAt,mobile:mobileArt,targetTowns:countyTowns.filter(t=>['新園鄉','東港鎮','林邊鄉','佳冬鄉','枋寮鄉'].includes(t.name)).map(t=>t.id),clear:(x,z,r)=>walkClear([x,z],r)&&(!walk||pointRingDistance([x,z],walk.intakeSite.pond)>r+.01&&walk.basins.every(b=>pointRingDistance([x,z],b.ring)>r+.01))&&coverRoadClear([x,z],r+.12)&&dryPlotFootprint(x,z,r,plotWet,hydroCorridors)&&originalArt.footprints.every(f=>Math.hypot(x-f.x,z-f.z)>r+f.radius+.10)&&reserved.every(f=>Math.hypot(x-f.point[0],z-f.point[1])>r+f.radius+.12)&&coverArt.fieldFootprints.every(f=>Math.hypot(x-f.x,z-f.z)>r+f.radius+.025)});
 const {footprints:waterFootprints,...waterReceipt}=coastalWater;originalArt.footprints.push(...waterFootprints);host.dataset.coastalWaterArt=JSON.stringify(waterReceipt);
 host.dataset.coverScenery=JSON.stringify({fields:coverArt.fields,fieldAudit:coverArt.fieldAudit,trees:coverArt.trees,buildings:coverArt.buildings,canopyStyle:coverArt.canopyStyle,facadeStyle:coverArt.facadeStyle,facadeBuildings:coverArt.facadeBuildings,regionalBuildings:coverArt.regionalBuildings,forestSurface:'v559-class-gated-canopy-texture',source:'2021-v200',status:'class-guided-miniatures'});
 host.dataset.dapengOutlet=JSON.stringify({coast:waterfront.coast.length,mouth:waterfront.mouth,bridgeVertices:bayLand.footprint.length,waterLevel:-.73});
 const route24Audit=new T.Group();route24Audit.name='台1、9、17、22、24、26、27、88平面參照（部分來源線段，非橋隧高程）';route24Audit.visible=false;sc.add(route24Audit);
 const route24=TAI24_SOURCE;
 const route24Points=route24.points.map(p=>geo(...p));
 const route24Line=new T.Line(new T.BufferGeometry().setFromPoints(route24Points.map(p=>new T.Vector3(p[0],heightAt(...p)+.30,p[1]))),new T.LineBasicMaterial({color:0x2e6485,depthTest:false,depthWrite:false}));route24Line.renderOrder=101;route24Audit.add(route24Line);
 const tail9=new T.Line(new T.BufferGeometry().setFromPoints(referencePaths[1].points.map(p=>new T.Vector3(p[0],heightAt(...p)+.30,p[1]))),new T.LineBasicMaterial({color:0x2e6485,depthTest:false,depthWrite:false}));tail9.renderOrder=101;route24Audit.add(tail9);
 for(const p of referencePaths.slice(2)){const line=new T.Line(new T.BufferGeometry().setFromPoints(p.points.map(q=>new T.Vector3(q[0],heightAt(...q)+.30,q[1]))),new T.LineBasicMaterial({color:p.route===88?0xb27b49:0x2e6485,depthTest:false,depthWrite:false}));line.renderOrder=101;route24Audit.add(line);}
 // These are independent source components, not artificial continuous roads.
 const primaryMat=new T.LineBasicMaterial({color:0x2e6485,depthTest:false,depthWrite:false});
 for(const source of PRIMARY_ROAD_SOURCE)for(const component of source.parts){
  const line=new T.Line(new T.BufferGeometry().setFromPoints(component.map(p=>{const q=geo(...p);return new T.Vector3(q[0],heightAt(...q)+.30,q[1]);})),primaryMat);
  line.name=source.name+'｜部分官方平面線段';line.renderOrder=101;route24Audit.add(line);
 }
 host.dataset.primaryRoadReferences=JSON.stringify(PRIMARY_ROAD_SOURCE.map(({route,sourceEdges,components,vertices,status})=>({route,sourceEdges,components,vertices,status})));
 const route24Button=$('#tai24-reference');if(route24Button)route24Button.onclick=()=>{route24Audit.visible=developerLayerVisibility(developerEnabled(),!route24Audit.visible,null);route24Button.setAttribute('aria-pressed',String(route24Audit.visible));};
 host.dataset.tai24Source=JSON.stringify({points:route24.points.length,lengthM:route24.lengthM,status:route24.status});
 // Read-only offshore boundary layer; no extra connected landmass,
 // ferry stop, inferred rock heights, or new walking surface.
 const offshoreAudit=new T.Group();offshoreAudit.name='恆春南方離岸行政界線（非潮汐岸線）';offshoreAudit.visible=false;sc.add(offshoreAudit);
 for(const ring of OFFSHORE_ADMIN.rings){
  const vertices=ring.map(p=>{const [x,z]=geo(...p);return new T.Vector3(x,-.66,z);});
  const line=new T.Line(new T.BufferGeometry().setFromPoints(vertices),new T.LineBasicMaterial({color:0xf9d9a3,depthTest:false,depthWrite:false}));line.renderOrder=102;offshoreAudit.add(line);
 }
 const bridgeRef=geo(...DAPENG_BRIDGE_REFERENCE.point),bridgeMarker=new T.Group();bridgeMarker.visible=false;sc.add(bridgeMarker);
 const pin=new T.Mesh(new T.RingGeometry(.11,.18,24),new T.MeshBasicMaterial({color:0xe49a43,side:T.DoubleSide,depthTest:false,depthWrite:false}));pin.rotation.x=-Math.PI/2;pin.position.set(bridgeRef[0],1.2,bridgeRef[1]);bridgeMarker.add(pin);
 const offshoreButton=$('#offshore-admin-view');if(offshoreButton)offshoreButton.onclick=()=>{offshoreAudit.visible=developerEnabled();$('#play-tools').open=false;modelPeek(geo(...OFFSHORE_FOCUS),'七星岩｜恆春離岸行政界線（非登陸點）',.15);};
 const bridgeButton=$('#dapeng-source-view');if(bridgeButton)bridgeButton.onclick=()=>{bridgeMarker.visible=developerEnabled();$('#play-tools').open=false;modelPeek(bridgeRef,'鵬灣跨海大橋｜來源輪廓與出海口，橋高示意',.48);};
 host.dataset.offshoreAdmin=JSON.stringify({count:OFFSHORE_ADMIN.rings.length,sourceAreaM2:OFFSHORE_ADMIN.sourceAreaM2,hotspotSamples:OFFSHORE_ADMIN.hotspotSamples,mode:OFFSHORE_ADMIN.status});
 host.dataset.dapengBridgeReference=JSON.stringify(DAPENG_BRIDGE_REFERENCE);
 const auditLines=new T.Group();auditLines.name='地理校對參照線';auditLines.visible=false;sc.add(auditLines);
 const auditSouth=p=>p[1]>=geo(120.62,22.34)[1]&&p[1]<=geo(120.67,22.26)[1];
 function auditLine(points,color){const line=new T.Line(new T.BufferGeometry().setFromPoints(points.map(p=>new T.Vector3(p[0],heightAt(...p)+.72,p[1]))),new T.LineBasicMaterial({color,depthTest:false,depthWrite:false}));line.renderOrder=100;auditLines.add(line);}
 const refSouth=surveyedRailwayPoints.filter(auditSouth),gameSouth=legacyHillside.points.filter(auditSouth);
 if(refSouth.length>1&&gameSouth.length>1){auditLine(refSouth,0x00baff);auditLine(gameSouth,0xff6c30);const delta=Math.max(...gameSouth.map(p=>distanceToRoute(p,surveyedRailwayPoints)));host.dataset.legacyRailReferenceDeviation=delta.toFixed(3);const active=railwayPoints.filter(auditSouth);const activeDelta=Math.max(0,...active.map(p=>distanceToRoute(p,surveyedRailwayPoints)));host.dataset.railReferenceDeviation=activeDelta.toFixed(3);const stat=$('#audit-offset');if(stat)stat.textContent='目前線位偏移：'+activeDelta.toFixed(3)+'；舊版美術偏移：'+delta.toFixed(3)+' 遊戲單位（對既有參照線，非實測誤差）';}
 const auditButton=$('#audit-reference');if(auditButton)auditButton.onclick=()=>{auditLines.visible=developerLayerVisibility(developerEnabled(),!auditLines.visible,null);auditButton.setAttribute('aria-pressed',String(auditLines.visible));};
  // V5.16: read-only local WGS84 excerpt of NLSC TOWN_MOI_1120317 and V5.13 model.
  // Source run 47576793762, artifact 15956655994: town-reference.geojson,
  // model.json, town-boundary-hotspots.geojson. Administrative boundary is NOT tidal shoreline.
  const harborOfficial=[[120.5947821,22.3598],[120.5946805,22.3599417],[120.5946429,22.3599253],[120.5945611,22.3598522],[120.5943081,22.3598201],[120.5931985,22.3609838],[120.5925992,22.3616411],[120.592559,22.3617286],[120.5925135,22.3617644],[120.592249,22.3620997],[120.591188,22.3624699],[120.5907003,22.363044],[120.5901593,22.3633163],[120.5901588,22.363421],[120.5901587,22.3634449],[120.59027,22.3635041],[120.5903045,22.3635305],[120.5913059,22.3642982],[120.5907012,22.365]];
  const harborModel=[[120.5947377,22.3598],[120.5945568,22.3600073],[120.5942474,22.3602934],[120.5949105,22.3608657],[120.5944463,22.3613358],[120.5940484,22.3618058],[120.5935621,22.3623372],[120.5934295,22.3625416],[120.5935842,22.3628073],[120.5930758,22.3634],[120.5927442,22.3632365],[120.5925453,22.3630934],[120.5924126,22.3631139],[120.5922358,22.3635226],[120.5921253,22.3635839],[120.5922358,22.3637066],[120.5923242,22.363911],[120.5923021,22.3640949],[120.5921695,22.3644628],[120.5919705,22.3648102],[120.5917179,22.365]];
  const harborHotspots=[[[120.5901971,22.3634653],[120.5921253,22.3635839],199.01,"officialToModel"],[[120.5931661,22.3632947],[120.592249,22.3620997],162.57,"modelToOfficial"],[[120.5908068,22.3629186],[120.5921253,22.3635839],154.48,"officialToModel"],[[120.5909534,22.3640279],[120.5921253,22.3635839],130.32,"officialToModel"],[[120.5934412,22.3625618],[120.5924292,22.3618712],129.26,"modelToOfficial"],[[120.592362,22.3619565],[120.5925453,22.3630934],127.3,"officialToModel"],[[120.5940089,22.361849],[120.5930787,22.3611152],125.62,"modelToOfficial"],[[120.5929559,22.3612499],[120.5938844,22.361985],125.58,"officialToModel"],[[120.5915201,22.362354],[120.5924126,22.3631139],124.61,"officialToModel"],[[120.5946265,22.3611533],[120.5937368,22.3604193],122.48,"modelToOfficial"],[[120.5923885,22.3631696],[120.5919931,22.362189],115.96,"modelToOfficial"],[[120.5923216,22.363933],[120.5913059,22.3642982],112.14,"modelToOfficial"]];
  const harborAudit=new T.Group();harborAudit.name='枋寮港行政界線比對（非海岸線）';harborAudit.visible=false;sc.add(harborAudit);
  const harborAuditStroke=(coordinates,color,order)=>{const pts=coordinates.map(([lon,lat])=>{const p=geo(lon,lat);return new T.Vector3(p[0],Math.max(0,heightAt(...p))+.78,p[1]);});const line=new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color,depthTest:false,depthWrite:false}));line.renderOrder=order;harborAudit.add(line);};
  for(const [point,nearest] of harborHotspots)harborAuditStroke([point,nearest],0xe6ddc6,101);
  harborAuditStroke(harborOfficial,0x16e5a0,102);
  harborAuditStroke(harborModel,0xec6df4,103);
  host.dataset.harborAuditHotspots=String(harborHotspots.length);
  host.dataset.harborAuditSource='NLSC-TOWN-MOI-1120317-v513';
  host.dataset.harborAuditMaxM=String(Math.max(...harborHotspots.map(p=>p[2])));
  const harborAuditButton=$('#harbor-audit-reference');
  if(harborAuditButton)harborAuditButton.onclick=()=>{harborAudit.visible=developerLayerVisibility(developerEnabled(),!harborAudit.visible,null);harborAuditButton.setAttribute('aria-pressed',String(harborAudit.visible));};

 const home=civicStart?closestLand([civicStart[0],civicStart[1]+4.2],'main','T01'):null;
 if(playtestStart==='trail-eluanbi')host.dataset.capeTrailTest=JSON.stringify(parkPath);
 let pos=playtestStart==='wanluan-street'&&wanluanGate?[...wanluanGate]:playtestStart==='taiwu-walk'&&taiwuGate?[...taiwuGate]:playtestStart==='bike-road'&&bikeRoads.length?[...bikeRoads[0].points[1]]:playtestStart==='hengchun-kitchen'&&kitchen?[kitchen[0],kitchen[1]+2.3]:playtestStart==='victory-village'&&villagePos?[villagePos[0],villagePos[1]+2.2]:playtestStart==='relief-taiwu'&&terrain.maximal>0?[...terrain.peak]:playtestStart==='donggang-gate'&&gatePos?closestLand([gatePos[0],gatePos[1]+2.4],'main'):playtestStart==='trail-eluanbi'&&parkPath.length?[...parkPath[0]]:playtestStart==='landmark-eluanbi'&&modelOnGround?[towerPos[0],towerPos[1]-3]:nearBayStart&&bay?[...bay]:playtestStart==='ferry'&&mainDock?[...mainDock]:playtestStart==='ferry-yanpu'&&subDock?[...subDock]:(home??closestLand(countyTowns[0].center,'main')),ride=null,overview=false,look=null,last=0,clock=0,siteOpen=false,bikeRide=null;
 const atWanluan=()=>!ride&&!bikeRide&&wanluanGate&&townAt(...pos)==='T12'&&Math.hypot(pos[0]-wanluanGate[0],pos[1]-wanluanGate[1])<2.9;
 const victoryEntry=$('#victory-entry');
 const atVictory=()=>Boolean(villagePos&&!ride&&!bikeRide&&landAt(...pos)==='main'&&Math.hypot(pos[0]-villagePos[0],pos[1]-villagePos[1])<5.5);
 victoryEntry.onclick=async()=>{
  if(!atVictory()||siteOpen)return;
  const view=saveCountyReturn({pos,look,overview}),savedZoom=cameraZoom;siteOpen=true;tapStop();
  const restore=()=>{({pos,look,overview}=view);cameraZoom=savedZoom;last=performance.now();siteOpen=false;victoryEntry.focus({preventScroll:true});};
  try{
   const {mountVictoryCourtyard}=await import('./victory-courtyard-view.js?v=20261204-courtyard-facing-woodwork');
   mountVictoryCourtyard(restore,{buildWalker:group=>buildAvatarModel(group,player)});
  }catch(err){restore();tapNotice('這個瀏覽器暫時無法開啟庭院，已回到縣圖。');console.error(err);}
 };
 wanluanEntry.onclick=async()=>{
  if(!atWanluan()||siteOpen)return;
  const view=saveCountyReturn({pos,look,overview});siteOpen=true;tapStop();
  const restore=()=>{({pos,look,overview}=view);last=performance.now();siteOpen=false;wanluanEntry.focus({preventScroll:true});};
  try{const {mountWanluanStreet}=await import('./wanluan-street-walk.js?v=20261204-street-depth');mountWanluanStreet(restore,{buildWalker:group=>buildAvatarModel(group,player)});}
  catch(err){restore();txt('目前無法進入萬巒豬腳街；仍可逛縣圖。');console.error(err);}
 };
 const atTaiwu=()=>!ride&&!bikeRide&&taiwuGate&&townAt(...pos)==='T29'&&Math.hypot(pos[0]-taiwuGate[0],pos[1]-taiwuGate[1])<3.1;
 taiwuEntry.onclick=async()=>{
  if(!atTaiwu()||siteOpen)return;
  const view=saveCountyReturn({pos,look,overview});siteOpen=true;tapStop();
  const restore=()=>{({pos,look,overview}=view);last=performance.now();siteOpen=false;taiwuEntry.focus({preventScroll:true});};
  try{const {mountTaiwuWalk}=await import('./taiwu-walk.js?v=trail-material-1646');mountTaiwuWalk(restore,{buildWalker:group=>buildAvatarModel(group,player),wheelchair:player.mobility==='輪椅'});}
  catch(err){restore();txt('目前無法進入泰武步道；仍可逛縣圖。');console.error(err);}
 };
 const atBay=()=>!ride&&!bikeRide&&bay&&Math.hypot(pos[0]-bay[0],pos[1]-bay[1])<4.2;
 bayEntry.onclick=async()=>{
  if(!atBay()||siteOpen)return;
  const view=saveCountyReturn({pos,look,overview});siteOpen=true;tapStop();
  try{const {mountBayCrossing}=await import('./bay-crossing.js?v=20261204-bay-walk-in');mountBayCrossing(()=>{({pos,look,overview}=view);siteOpen=false;bayEntry.focus();},{buildWalker:group=>buildAvatarModel(group,player),appearance:player.top,wheelchair:player.mobility==='輪椅'});}
  catch(err){siteOpen=false;txt('現在無法開啟此景區，可繼續逛縣圖。');console.error(err);}
 };

 let venueReturn=null;
 const nearVenue=()=>{
  if(ride||bikeRide)return null;
  let best=null,gap=5.2;
  for(const v of originalArt.landmarks){
   const d=Math.hypot(pos[0]-v.point[0],pos[1]-v.point[1]);if(d<gap&&townAt(...pos)===v.town){gap=d;best=v;}
  }
  return best;
 };
 function enterOriginalVenue(v){
  if(!v||siteOpen||ride||bikeRide)return;
  venueReturn=saveCountyReturn({pos,look,overview});siteOpen=true;tapStop();
  openOriginalInterior(v.name,v.id);
 }
 hengchunEntry.onclick=()=>enterOriginalVenue(nearVenue());
 addEventListener('happiness-interior-close',()=>{
  if(!venueReturn)return;
  ({pos,look,overview}=venueReturn);venueReturn=null;siteOpen=false;last=performance.now();
  hengchunEntry.focus({preventScroll:true});
 });
 const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
 const adjustZoom=ratio=>{if(Number.isFinite(ratio)&&ratio>0)cameraZoom=clamp(cameraZoom*ratio,.43,2.45);};
 let viewYaw=0,viewTilt=0,orbitMode=false;
 const orbitToggle=$('#camera-rotate'),orbitReset=$('#camera-reset-angle');
 function syncOrbit(){
  orbitToggle.setAttribute('aria-pressed',String(orbitMode));
  orbitToggle.textContent=orbitMode?'拖曳：旋轉視角':'旋轉視角';
  host.dataset.cameraOrbitMode=orbitMode?'rotate':'pan';
  host.dataset.cameraBearing=viewYaw.toFixed(3);host.dataset.cameraTilt=viewTilt.toFixed(3);
 }
 function orbitBy(dx,dy){
  if(siteOpen||!Number.isFinite(dx+dy))return;
  const id=look&&previewPointNames.get(look);
  if(id===detailName){neishiDetail?.rotate(dx,dy);return;}
  if(id===nanwanName){nanwanDetail?.rotate(dx,dy);return;}
  viewYaw=wrapBearing(viewYaw+dx*.0095);
  viewTilt=clamp(viewTilt+dy*.006,-.89,.88);syncOrbit();
 }
 orbitToggle.onclick=()=>{orbitMode=!orbitMode;syncOrbit();$('#play-tools').open=false;};
 orbitReset.onclick=()=>{viewYaw=0;viewTilt=0;syncOrbit();$('#play-tools').open=false;};
 syncOrbit();
 function dragView(dx,dy){
  if(siteOpen||!Number.isFinite(dx+dy))return;
  if(orbitMode){orbitBy(dx,dy);return;}
  if(look&&previewPointNames.get(look)===detailName){neishiDetail?.rotate(dx,dy);return;}
  if(look&&previewPointNames.get(look)===nanwanName){nanwanDetail?.rotate(dx,dy);return;}
  const origin=look??(overview?overviewOrigin:pos),alt=(overview?555:21)*cameraZoom;
  const dist=Math.max(1,Math.hypot(cam.position.x-origin[0],cam.position.z-origin[1]));
  const ux=(cam.position.z-origin[1])/dist,uz=-(cam.position.x-origin[0])/dist;
  const my=2*(alt+6)*Math.tan(cam.fov*Math.PI/360)/Math.max(1,r.domElement.clientHeight);
  selectedTown=null;look=[clamp(origin[0]+(-dx*ux+dy*uz*1.20)*my,-510,510),clamp(origin[1]+(-dx*uz-dy*ux*1.20)*my,-630,630)];
 }
 let qaPins=null;
 function tapView(clientX,clientY,gesture={}){
  if(siteOpen||ride||viewLatch.pending()||performance.now()<cameraJumpUntil||(look&&[detailName,nanwanName].includes(previewPointNames.get(look))))return;
  if(!bikeRide&&qaPins?.pick(clientX,clientY,(gesture.maxTravel??0)<5))return;
  const box=r.domElement.getBoundingClientRect();
  if(!box.width||!box.height)return;
  venueRay.setFromCamera({x:(clientX-box.x)/box.width*2-1,y:1-(clientY-box.y)/box.height*2},cam);
  const picked=!bikeRide&&placesV541.pick(venueRay);if(picked){focusV541Place(picked);return;}
  const hit=!bikeRide&&venueRay.intersectObjects(originalArt.landmarks.map(x=>x.target),true)[0];
  if(hit){
   const entry=originalArt.landmarks.find(v=>{let p=hit.object;while(p){if(p===v.target)return true;p=p.parent;}return false;});
   if(entry&&nearVenue()===entry){tapStop();enterOriginalVenue(entry);return;}
  }
  const ground=tapGroundPoint(venueRay.ray,heightAt);
  tapStop();
  if(bikeRide){
   const point=ground&&nearestBicyclePoint(ground,[bikeRide.road],2.15);
   if(!point){tapNotice('騎乘時請點目前這條道路，或下車步行。');return;}
   bikeTarget=point.at;tapRing.position.set(point.point[0],heightAt(...point.point)+.095,point.point[1]);tapRing.visible=true;return;
  }
  if(ground&&!landAt(...ground)){tapNotice('這裡是海面，請到碼頭搭船。');return;}
  const path=ground&&tapWalkRoute(pos,ground,onClearGround);
  if(!path){tapNotice('這裡目前走不到，請點附近連得上的陸地。');return;}
  routePoints=path;tapTarget=routePoints[0];
  const goal=path.at(-1);tapRing.position.set(goal[0],heightAt(...goal)+.095,goal[1]);tapRing.visible=true;
 }
 mountMapGestures(r.domElement,{tap:tapView,pan:dragView,orbit:orbitBy,twist:angle=>orbitBy(angle/.0095,0),zoom:ratio=>{if(!siteOpen)adjustZoom(ratio);}});
 $('#zoom-in').onclick=()=>adjustZoom(.76);$('#zoom-out').onclick=()=>adjustZoom(1.31);
 addEventListener('blur',tapStop);
 const txt=s=>{if(live.textContent!==s)live.textContent=s;};
 const townLabel=point=>countyTowns.find(t=>t.id===townAt(...point))?.name||'';
 const browsing=()=>overview||Boolean(look&&Math.hypot(look[0]-pos[0],look[1]-pos[1])>5.2);
 const showTown=name=>{
  const marker=townLabel(pos)|| (ride?ride.crossing.ports.join('－')+'航道':'海上');
  const view=look&&(townLabel(look)||(landAt(...look)?'陸地':'海面'));
  const title=name||(overview?'屏東縣全覽':browsing()?'查看 '+view:marker);
  if(place.textContent!==title)place.textContent=title;
 };
 let lastSight=null;
 function showSight(){
  let item=null;
  if(!ride&&!browsing()){
   let distance=6;
   for(const candidate of modelSights){
    const d=Math.hypot(candidate.point[0]-pos[0],candidate.point[1]-pos[1]);
    if(d<distance){item=candidate;distance=d;}
   }
  }
  if(item===lastSight)return;
  lastSight=item;$('#nearby').hidden=!item;
  if(item){$('#sightTitle').textContent=item.name;$('#sightDetails').textContent=item.description;$('#sightSource').href=item.source;}
  $('#cape-bird-link').hidden=!item||item.model!=='eluanbi'||!capeBird;
  if(item?.model==='eluanbi'&&capeBird){$('#cape-bird-link').href=CAPE_BIRD_INFO.url;$('#cape-bird-link').title=CAPE_BIRD_INFO.note;}
 }
 const previewPointNames=new WeakMap(),landmarkFocusByPoint=new WeakMap();
 const peekBack=$('#peek-back'),place=$('#place'),teleportBtn=$('#teleport-to-view');
 let selectedTown=null;
 // Keep navigation eligibility and the visible control synchronized in the
 // event handler, not only on the next (potentially slow) WebGL frame.
 function syncTeleportControl(){
  const name=look&&previewPointNames.get(look);
  const landmark=look&&landmarkFocusByPoint.get(look);
  const canTeleport=Boolean(look&&!overview&&!siteOpen&&!ride&&!bikeRide&&!name?.includes('非登陸點')&&(!landmark||landmark.placed));
  teleportBtn.hidden=!look||overview;teleportBtn.disabled=!canTeleport;
  const label='傳送角色到'+(name?'「'+name+'」':'此視角');
  if(teleportBtn.textContent!==label)teleportBtn.textContent=label;
 }
 function returnToPawn(){selectedTown=null;look=null;overview=false;cameraZoom=1;viewYaw=0;viewTilt=0;syncOrbit();requestCameraJump();syncTeleportControl();}
 function modelPeek(point,name,zoom,landmark=null){
  selectedTown=landmark?.town??null;look=[...point];previewPointNames.set(look,name);
  if(landmark)landmarkFocusByPoint.set(look,landmark);
  overview=false;cameraZoom=zoom;viewYaw=0;viewTilt=0;syncOrbit();requestCameraJump();syncTeleportControl();
 }
 function focusV541Place(entry){
  if(siteOpen||ride||bikeRide)return;
  tapStop();modelPeek(entry.point,entry.name+(entry.placed?'｜遊戲縮景':'｜參考點（未建模）'),entry.bounds?1:.65,entry);v541Select.value=entry.id;host.dataset.landmarkFocusId=entry.id;
  $('#play-tools').open=false;host.focus({preventScroll:true});
 }
 const v541Panel=document.createElement('div');v541Panel.style.cssText='display:grid;gap:6px;margin:8px 0';
 const v541Select=document.createElement('select');v541Select.id='camera-preset-select';v541Select.setAttribute('aria-label','地標與迎賓牌坊');v541Select.style.maxWidth='100%';
 const blank=document.createElement('option');blank.value='';blank.textContent='地標與迎賓牌坊（遊戲縮景）';v541Select.append(blank);
 populateLandmarkMenu(v541Select,placesV541.entries,focusV541Place,id=>countyTowns.find(t=>t.id===id)?.name??id);
 const borderBtn=document.createElement('button');borderBtn.type='button';borderBtn.id='v541-border-toggle';borderBtn.textContent='高屏溪行政外框參考';borderBtn.setAttribute('aria-pressed','false');borderBtn.onclick=()=>{placesV541.border.visible=!placesV541.border.visible;borderBtn.setAttribute('aria-pressed',String(placesV541.border.visible));};
 v541Panel.append(v541Select,borderBtn);$('#play-tools .tool-panel').prepend(v541Panel);
 const activeCrossing=mountComparison({visitor,stationSites,clearPlatforms,stationModels,panel:v541Panel,scene:sc,host,geo,heightAt,canFocus:()=>!siteOpen&&!ride&&!bikeRide,
  focus:(...args)=>{tapStop();$('#play-tools').open=false;modelPeek(...args);},
  overview:()=>{tapStop();$('#play-tools').open=false;overview=true;look=null;cameraZoom=1;viewYaw=0;viewTilt=0;syncOrbit();requestCameraJump();}
 });
 addJunctionMenu(v541Panel,expresswayPaths,({center,name,span})=>{
  if(siteOpen||ride||bikeRide)return;
  const comparison=$('#county-source-view');
  if(comparison.value){comparison.value='';comparison.onchange();}
  tapStop();$('#play-tools').open=false;
  modelPeek(center,name+'｜高架與匝道示意',Math.max(.125,span*(mobileArt?.09:.045)));
 });
 function bindPeek(id,point,name,zoom){
  $(id).onclick=()=>modelPeek(point,name,zoom);
 }
 choice.onchange=()=>{const town=countyTowns.find(t=>t.id===choice.value);if(town){const focus=focusByTown.get(town.id);modelPeek(focus.point,town.name,focus.zoom);selectedTown=town.id;}else returnToPawn();};
 // The regional buttons deliberately show verified-in-model township areas,
 // not fabricated detailed landmarks or measured village entrances.
 for(const id of ['T09','T11','T26','T27','T28','T29','T30','T31','T32','T33','T23','T24']){
  const town=countyTowns.find(t=>t.id===id),button=$('#region-'+id);
  if(town&&button)button.onclick=()=>{const focus=focusByTown.get(id);modelPeek(focus.point,town.name+'｜行政聚落縮景',focus.zoom);selectedTown=id;$('#play-tools').open=false;};
 }
 teleportBtn.onclick=()=>{
  if(!look||overview||siteOpen||ride||bikeRide)return;
  const name=previewPointNames.get(look)||'目前畫面中心';
  const landmark=landmarkFocusByPoint.get(look);if(landmark&&!landmark.placed){tapNotice('此處仍是地理參考點，尚未建模，不開放打卡傳送。');return;}
  if(name.includes('非登陸點')){tapNotice('離岸行政界線僅供參照，不可傳送。');return;}
  const result=safeTeleport(look,{landAt,townAt,heightAt,requiredTown:selectedTown,maxRadius:8,clear:(x,z,r)=>clearVillage(x,z)&&dryPlotFootprint(x,z,r,plotWet,hydroCorridors)&&
   originalArt.footprints.every(f=>Math.hypot(x-f.x,z-f.z)>f.radius+r+.12)&&
   reserved.every(f=>Math.hypot(x-f.point[0],z-f.point[1])>f.radius+r+.12)});
  if(!result){host.dataset.teleportResult='no-safe-ground';tapNotice('附近找不到符合陸地、坡度與障礙物條件的位置，角色維持原處。');return;}
  selfie?.exit();tapStop();pos=[...result.point];passport?.arrive(landmark,result);host.dataset.playtestPosition=pos.map(x=>x.toFixed(2)).join(',');host.dataset.teleportResult=JSON.stringify(result);returnToPawn();$('#play-tools').open=false;tapNotice('已傳送至'+(townLabel(pos)||name)+'的遊戲陸地。');host.focus({preventScroll:true});
 };
 $('#overview').onclick=()=>{overview=!overview;look=null;cameraZoom=1;requestCameraJump();};
 $('#return-camera').onclick=returnToPawn;
 const artField=()=>modelPeek(landscapeMosaic.focus,illustrativeArt?'屏東平原｜田園縮景（美術示意）':'屏東平原｜2021土地覆蓋分類縮景',1.55);
 if($('#art-field-view'))$('#art-field-view').onclick=artField;
 if($('#art-county-view'))$('#art-county-view').onclick=()=>{overview=true;look=null;cameraZoom=1;viewYaw=0;viewTilt=0;syncOrbit();requestCameraJump();};
 if($('#art-forest-view'))$('#art-forest-view').onclick=()=>modelPeek(geo(120.75,22.65),'北大武山區｜森林縮景（美術示意）',1.65);
 if($('#art-pawn-view'))$('#art-pawn-view').onclick=returnToPawn;
 peekBack.onclick=()=>{returnToPawn();host.focus({preventScroll:true});};
 if($('#hengchun-dsm-view'))bindPeek('#hengchun-dsm-view',geo(120.799,21.99),'恆春半島｜來源地表高程',1.0);
 if($('#dawu-ridge-view'))bindPeek('#dawu-ridge-view',geo(120.752,22.645),'北大武山西側山稜｜地形縮景',1.30);
 bindPeek('#pingtung-rail-view',[northStation.x-.55,northStation.z+.20],'屏東車站',.72);
 bindPeek('#chaozhou-rail-view',[northStation.chao.x-.65,northStation.chao.z+.12],'潮州高架站',.72);
 if(zhOld)bindPeek('#zhutian-heritage-view',[zhOld.x,zhOld.z],'竹田高架站與木造舊站｜縮景',.84);
 else $('#zhutian-heritage-view').hidden=true;

 if(fangliao)$('#fangliao-station-view').onclick=()=>{ $('#play-tools').open=false;modelPeek(fangliao.pos,FANG_LIAO_STATION.name,mobileArt?.92:.72); };
 bindPeek('#linbian-rail-view',[linbianScene.x+1.5,linbianScene.z+1.2],'林邊車站',.83);
 $('#south-corridor-view').onclick=()=>{$('#play-tools').open=false;modelPeek(geo(120.647,22.289),'屏南台1線與南迴鐵道',mobileArt?.57:.54);};
 $('#gaoping-junction-view').onclick=()=>{$('#play-tools').open=false;modelPeek(gaoping.confluenceFocus,'高屏溪｜旗山溪、荖濃溪匯流口',mobileArt?1.12:1.20);};
 $('#gaoping-mouth-view').onclick=()=>{$('#play-tools').open=false;modelPeek(gaoping.mouthFocus,'高屏溪｜新園—林園河口',mobileArt?.83:.90);};
 $('#gaoping-bridges-view').onclick=()=>{$('#play-tools').open=false;modelPeek(gaoping.focus,'高屏溪｜新舊鐵路橋',mobileArt?.67:.61);};
 $('#fangliao-harbor-view').onclick=()=>{$('#play-tools').open=false;modelPeek(harbor.center,'枋寮漁港',mobileArt?.67:.58);};
 $('#donggang-market-view').onclick=()=>{$('#play-tools').open=false;modelPeek(marketCenter,'東港華僑市場｜來源建築輪廓',.82);};
 $('#mapped-ponds-view').onclick=()=>{$('#play-tools').open=false;modelPeek(geo(120.434,22.482),'新園鹽埔｜OSM 養殖池輪廓縮景',.42);};
 // Midpoint of recovered source ponds 642360512 and 998666051; retain the
 // original Yanpu overview and give these source outlines a separate close view.
 const pondRecoveryFocus=geo(120.46944417,22.45794292);
 host.dataset.pondRecoveryView=JSON.stringify({sourceIds:[642360512,998666051],point:pondRecoveryFocus,sourceCoordinates:[120.46944417,22.45794292]});
 $('#mapped-ponds-detail-view').onclick=()=>{$('#play-tools').open=false;modelPeek(pondRecoveryFocus,'大鵬灣西北側｜來源養殖池近景',mobileArt?1.2:1);};
 $('#donggang-estuary-view').onclick=()=>{$('#play-tools').open=false;modelPeek(geo(120.443,22.470),'東港溪下游與雙港｜來源水岸',mobileArt?.68:.60);};
 $('#baisha-coast-view').onclick=()=>{$('#play-tools').open=false;modelPeek(geo(120.385,22.352),'白沙觀光港與中澳沙灘｜縮景',mobileArt?.58:.52);};
 $('#dapeng-lagoon-view').onclick=()=>{$('#play-tools').open=false;modelPeek(bayLand.center,'大鵬灣潟湖與跨海大橋',mobileArt?1.1:.86);};
 if(qingzhou)$('#qingzhou-swash-view').onclick=()=>{ $('#play-tools').open=false;modelPeek(qingzhou.center,QINGZHOU_MAIN.name,.78); };
 bindPeek('#donggang-mid-river-view',[donggangMid.center[0],donggangMid.center[1]-.23],'東港溪跨溪橋',.78);
 if(westShore.center)$('#southwest-shore-view').onclick=()=>{$('#play-tools').open=false;modelPeek(westShore.center,'枋寮以南礫岸',mobileArt?.82:.75);};
 if(eastShore.center)$('#jialeshui-shore-view').onclick=()=>{$('#play-tools').open=false;modelPeek(eastShore.center,'佳樂水砂岩海岸',mobileArt?.85:.75);};
 for(const {key,label,title,decks} of bayBridges){
  if(!decks.length)continue;
  const button=document.createElement('button');
  button.id=key+'-view';button.type='button';button.textContent=label;
  const mid=decks.map(({rows})=>rows[Math.floor(rows.length/2)][1]);
  const focus=[0,2].map(k=>(mid[0][k]+mid[1][k])/2);
  button.onclick=()=>{$('#play-tools').open=false;modelPeek(focus,title,mobileArt?1.24:.68);};
  $('#fangshan-rail-view').after(button);
 }
 const accessTitle='鵬灣大道一段｜取水池入口（高差示意）';
 if(access){
  const button=document.createElement('button');
  button.type='button';button.id='intake-access-view';button.textContent='取水池入口';
  button.onclick=()=>{$('#play-tools').open=false;modelPeek(access.points[1],accessTitle,mobileArt?.42:.23);};
  $('#fangshan-rail-view').after(button);
 }
 const intakeTitle='共同取水池｜環池步道（高度示意）';
 if(host.dataset.intakeSite){
  const button=document.createElement('button');
  button.id='intake-view';button.type='button';button.textContent='共同取水池';
  button.onclick=()=>{$('#play-tools').open=false;modelPeek(walk.intakeSite.pond[3],intakeTitle,mobileArt?1.9:.92);};
  $('#fangshan-rail-view').after(button);
 }
 const wetlandTitle='右岸濕地步道｜間歇性蓄水區（示意）';
 if(host.dataset.wetlandPaths){
  const button=document.createElement('button');
  button.id='wetland-paths-view';button.type='button';button.textContent='右岸濕地步道';
  button.onclick=()=>{$('#play-tools').open=false;modelPeek(walk.branch.at(-1),wetlandTitle,mobileArt?1.8:.94);};
  $('#fangshan-rail-view').after(button);
 }
 const walkTitle='右岸濕地人行橋｜橋高及欄杆示意';
 if(host.dataset.wetlandWalk){
  const button=document.createElement('button');
  button.id='wetland-walk-view';button.type='button';button.textContent='右岸濕地人行橋';
  button.onclick=()=>{$('#play-tools').open=false;modelPeek(walk.focus,walkTitle,mobileArt?1.26:.85);};
  $('#fangshan-rail-view').after(button);
 }
 const cycleTitle='環灣自行車橋｜間歇性蓄水區（高度示意）';
 if(host.dataset.bayCycleLink){
  const button=document.createElement('button');
  button.id='bay-cycle-link-view';button.type='button';button.textContent='環灣自行車橋';
  button.onclick=()=>{$('#play-tools').open=false;modelPeek(cycleLink.focus,cycleTitle,mobileArt?1.35:.8);};
  $('#fangshan-rail-view').after(button);
 }
 const pumpTitle='林邊抽水站｜站房及高度示意';
 if(host.dataset.linbianPump){
  const button=document.createElement('button');
  button.id='linbian-pump-view';button.type='button';button.textContent='林邊抽水站';
  button.onclick=()=>{$('#play-tools').open=false;modelPeek(pump.center,pumpTitle,mobileArt?1.26:.86);};
  $('#fangshan-rail-view').after(button);
 }
 const pavilionTitle='映霞橋亭｜環灣自行車道（亭頂與高度示意）';
 if(host.dataset.yingxia){
  const button=document.createElement('button');
  button.id='yingxia-view';button.type='button';button.textContent='映霞橋亭';
  button.onclick=()=>{$('#play-tools').open=false;modelPeek(pavilion.center,pavilionTitle,mobileArt?1.04:.74);};
  $('#fangshan-rail-view').after(button);
 }
 const kandingTitle='崁頂交流道北側｜屏75雙橋（高度示意）';
 if(crossingReceipts.some(x=>x.way===1423877951)){
  const button=document.createElement('button');
  button.type='button';button.id='kanding-stream-view';button.textContent='屏75雙橋';
  button.onclick=()=>{$('#play-tools').open=false;modelPeek(geo(120.52205,22.52461),kandingTitle,mobileArt?.69:.4);};
  $('#fangshan-rail-view').after(button);
 }
 const civicViews=[
  ...stationModels.filter(s=>s.parts.every(p=>p.placed)).map(s=>[
   'station-'+s.parts[0].id,s.name+'車站',s.parts.some(p=>p.kind==='building')?'站房與月台輪廓，側移及高度示意':'雙月台輪廓，單線軌道、側移及高度示意',s.point,s.parts[0].bottom,Math.max(.78,s.span*1.12)]),
  ['wetland-east','右岸濕地東側','季節性水域示意，跨水構造待核實',walk?.links.find(l=>l.id===1028558094)&&geo(120.49179,22.44322),0,.94],
  ['pt75-level','屏75平交道','屏東線雙向路口，坡度示意',crossing?.entries[0].point.map((v,j)=>(v+crossing.entries[1].point[j])/2),0,.38],
  ['pt27-village','台27線勝利星村東側','國土測繪中心道路線形，路幅與高度示意，缺口待查',geo(120.4892,22.67863),0,3.2],
  ['liucuo-span','台27線劉厝橋','殺蛇溪局部，雙向合併，橋高及河寬示意',liucuoDeck?.center,liucuoDeck?heightAt(...liucuoDeck.center):0,.32],
  ['jiuru-span','台3線九如橋','武洛溪，河寬及橋高示意',geo(120.48864,22.72458),0,.66],
  ['donggang-office','東港鎮公所','建築輪廓，外觀示意',harborSource.receipt.find(x=>x.id==='929277203'&&x.placed)?.point,0,.45],
  ['fangshan-station','枋山車站','站房與雙月台，側移及高度示意',clearPlatforms.find(d=>d.name==='枋山')?.focus??stationParts[0].point,JSON.parse(host.dataset.fangshanModels)[0].bottom,.8]
 ].filter(v=>v[3]).map(([id,name,caption,point,base,zoom])=>({id,name,title:name+'｜'+caption,point,base,zoom}));
 for(const view of civicViews){
  const button=document.createElement('button');
  button.type='button';button.id=view.id+'-view';button.textContent=view.name;
  button.onclick=()=>{$('#play-tools').open=false;modelPeek(view.point,view.title,view.zoom*(mobileArt?1.65:1));};
  $('#fangshan-rail-view').after(button);
 }
 const offices=harborSource.receipt.filter(h=>h.town&&h.placed);
 if(offices.length){
  const select=document.createElement('select');
  select.id='district-office-view';select.setAttribute('aria-label','鄉鎮市公所近景');
  select.add(new Option('公所近景（高度示意）',''));
  for(const h of offices){
   const title=h.name+'｜原位輪廓，'+(h.levels?'樓層依圖資，高度示意':'樓層與高度示意');
   civicViews.push({id:h.id,town:h.town,title,point:h.point,base:h.base});
   select.add(new Option(h.name,title));
  }
  select.onchange=()=>{
   const v=civicViews.find(v=>v.title===select.value);
   if(!v)return;
   const h=offices.find(h=>h.id===v.id);
   select.value='';$('#play-tools').open=false;
   modelPeek(h.point,v.title,Math.max(.24,h.radius*3.1)*(mobileArt?1.95:1));
  };
  $('#donggang-office-view').after(select);
 }
 const deckTitle='鵬灣跨海大橋｜橋面標線與橋塔示意';
 if(bands){
  const button=document.createElement('button');
  button.type='button';button.id='bay-deck-view';button.textContent='跨海大橋橋面';
  button.onclick=()=>{$('#play-tools').open=false;modelPeek(bayLand.deck.at(-2).map((v,i)=>v*.43+bayLand.deck.at(-1)[i]*.57),deckTitle,mobileArt?1.5:1.05);};
  $('#fangshan-rail-view').after(button);
 }
 const parallelTitle='鵬灣大道一段與台17線｜路寬示意';
 if(parallel){
  const button=document.createElement('button');
  button.type='button';button.id='bay-parallel-view';button.textContent='鵬灣大道一段';
  button.onclick=()=>{$('#play-tools').open=false;modelPeek(geo(120.4834783,22.4559797),parallelTitle,mobileArt?2.6:1.7);};
  $('#fangshan-rail-view').after(button);
 }
 const ringTitle='環灣道路與台17線｜林邊交流道';
 if(junction){
  const ringButton=document.createElement('button');
  ringButton.id='bay-junction-view';ringButton.type='button';ringButton.textContent='環灣道路接台17線';
  ringButton.onclick=()=>{$('#play-tools').open=false;modelPeek(junction.path.points[1],ringTitle,mobileArt?1.5:1);};
  $('#fangshan-rail-view').after(ringButton);
 }
 const mouthTitle='枋山溪出海口｜河寬及橋高示意';
 const mouthButton=document.createElement('button');
 mouthButton.id='fangshan-mouth-view';mouthButton.type='button';mouthButton.textContent='枋山溪出海口';
 mouthButton.onclick=()=>{$('#play-tools').open=false;modelPeek([mouth596.bridge.x-.36,mouth596.bridge.z+.29],mouthTitle,mobileArt?1.43:1);};
 $('#neishi-mouth-view').after(mouthButton);
 const firstTitle='枋山一號隧道｜洞口及山形示意';
 if(firstBore){
  const button=document.createElement('button');
  button.type='button';button.id='fangshan-first-view';button.textContent='枋山一號隧道';
  button.onclick=()=>{$('#play-tools').open=false;modelPeek(firstBore.point,firstTitle,mobileArt?1.38:1);};
  $('#fangshan-rail-view').after(button);
 }
 if(fangshanPortal)$('#fangshan-rail-view').onclick=()=>{$('#play-tools').open=false;modelPeek(fangshanPortal.point,'枋山站以東｜南迴線入山',mobileArt?1.15:.95);};
 if(gangkou.riverMouth)$('#gangkou-river-view').onclick=()=>{$('#play-tools').open=false;modelPeek(gangkou.riverMouth,'港口溪河口',mobileArt?.90:.83);};
 if(gangkou.riverBend)$('#gangkou-bend-view').onclick=()=>{$('#play-tools').open=false;modelPeek(gangkou.riverBend,'港口溪滿州河灣',mobileArt?.95:.87);};
 bindPeek('#linbian-river-view',linbianRiver.mouth,'林邊溪出海口',.91);
 if($('#linbian-upper-view'))bindPeek('#linbian-upper-view',linbianRiver.upper,'林邊溪｜瓦魯斯溪',1.25);
 $('#civic-street-view').onclick=()=>{look=null;overview=false;cameraZoom=.68;requestCameraJump();};
 $('#fangliao-overpass-view').onclick=()=>{ $('#play-tools').open=false;modelPeek(geo(120.60808,22.36),'枋寮陸橋',.89); };
 bindPeek('#fenggang-road-view',FENGGANG_MAIN_JUNCTION,'楓港道路',1.06);
 if(southLand.faces.length)bindPeek('#inner-lion-foothills-view',geo(120.670,22.3125),'加祿至內獅山坡',.93);
 else $('#inner-lion-foothills-view').hidden=true;
 $('#neishi-mouth-view').onclick=()=>{
  if(ride||siteOpen)return;
  neishiDetail??=makeNeishiDetail(detailModel(geo,(x,z)=>townAt(x,z)!==null,(x,z)=>Math.max(terrain.heightAt(x,z),southLand.heightAt(x,z)),roads[arterial].points,surveyedRailwayPoints,creekModel));
  tapStop();$('#play-tools').open=false;modelPeek(geo(120.6430,22.3091),detailName,.78);
 };
 $('#nanwan-main-view').onclick=()=>{if(ride||siteOpen)return;tapStop();$('#play-tools').open=false;modelPeek(geo(...NANWAN_REVIEW.center),'南灣主圖砂岸',.56);};
 $('#nanwan-swash-view').onclick=()=>{
  if(ride||siteOpen)return;
  const m=makeNanwanRelief();nanwanDetail??=makeNanwanReliefArt(m);
  tapStop();$('#play-tools').open=false;modelPeek(geo(...m.origin),nanwanName,.78);
 };
 const cycle=$('#county-bike'),scooter=$('#county-scooter');
 const onClearGround=(from,q)=>clearVillage(...q)&&canStepAcrossLand(from,q,landAt)&&originalArt.footprints.every(f=>{
  const before=(from[0]-f.x)**2+(from[1]-f.z)**2,after=(q[0]-f.x)**2+(q[1]-f.z)**2;
  return after>(f.radius+.12)**2||after>=before;
 });
 function rideOnRoad(mode){
  if(ride||siteOpen)return;
  if(bikeRide){if(bikeRide.mode!==mode)return;bikeRide=null;tapStop();host.focus({preventScroll:true});return;}
  const top=nearestBicyclePoint(pos,bikeRoads);
  if(!top||landAt(...pos)!=='main'||!onClearGround(pos,top.point))return;
  const pt=sampleRoute(top.road,top.at);
  bikeRide={...top,mode,point:[...pos],heading:pt.heading};tapStop();look=null;overview=false;cameraZoom=1;host.focus({preventScroll:true});
 }
 cycle.onclick=()=>rideOnRoad('bicycle');scooter.onclick=()=>rideOnRoad('scooter');
 $('#ferry').onclick=()=>{if(ride||bikeRide||siteOpen)return;const dock=nearestDock(pos);if(dock){ride={...dock,start:clock};tapStop();look=null;overview=false;cameraZoom=1;}};
 let lastSize=[0,0];function size(){if(contextLost)return;const {width,height}=host.getBoundingClientRect();const w=Math.round(width),h=Math.round(height);if(w<1||h<1)return;const dpr=tierPixelRatio(viewportPixelRatio(w,h,devicePixelRatio||1,mobileArt),governor.tier);host.dataset.qualityTier=governor.tier.name;if(w===lastSize[0]&&h===lastSize[1]&&r.getPixelRatio()===dpr)return;lastSize=[w,h];if(r.getPixelRatio()!==dpr)r.setPixelRatio(dpr);host.dataset.viewportDpr=String(dpr);r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();}
 // Resizing clears the WebGL drawing buffer. Consume the latest size only
 // in a frame that will draw, never in a second callback after rendering.
 new ResizeObserver(()=>{viewportDirty=true;}).observe(host);size();
 const transportOverview=mountTransportOverview({scene:sc,host,roads:[...finishedRoads,dryTail],rail:portalIndex>=0?rail.points.slice(0,portalIndex+1):rail.points,reference:[...referencePaths,...hengchunSurfaces].map(p=>p.points),national:NATIONAL3_EDGES.map(e=>e.points.map(p=>geo(...p))),heightAt,toggle:$('#v548-transport-toggle'),camera:cam,viewportHeight:()=>r.domElement.clientHeight});
 host.dataset.national3Source=JSON.stringify(NATIONAL3_RECEIPT);
 const roadSupport=roadTopSampler(sc);
 const {base:actorBase,support:walkSupport}=bayContactHeight(countyBay.deckTriangles,heightAt,roadSupport.at);
 if(contactAuditEnabled){
  // Compare both contact paths against the visible deck, with nearby roads loaded.
  let samples=0,maxBefore=0,maxAfter=0;
  for(const face of countyBay.deckTriangles){
   for(let a=1;a<10;a++)for(let b=1;a+b<10;b++){
    const [x,y,z]=face[0].map((v,k)=>(a*v+b*face[1][k]+(10-a-b)*face[2][k])/10);
    maxBefore=Math.max(maxBefore,Math.abs(Math.max(heightAt(x,z),roadSupport.at(x,z))-y));
    maxAfter=Math.max(maxAfter,Math.abs(walkSupport(x,z)-y));
    samples++;
   }
  }
  host.dataset.bayDeckContact=JSON.stringify({samples,maxBefore,maxAfter,units:'model'});
 }
 const continuity=roadGapLedger(roadPlans,[...finishedRoads,dryTail],roadSupport.at,heightAt);host.dataset.roadContinuityAudit=JSON.stringify({mode:'remaining-gaps-and-aligned-existing-surface-candidates',routes:continuity,unknownNational:93,note:'Model lengths; aligned pavement is not confirmation of road identity, survey grade or route connectivity. Unknown bridge/tunnel segments remain unresolved.'});
 host.dataset.groundFoundationAudit=JSON.stringify({mode:'analytic-model-terrain',original:originalArt.foundationAudit,classified:coverArt.foundationAudit,treeRoots:coverArt.rootAudit,fixedLandmarks:placesV541.fixedAudit,stationGround:JSON.parse(host.dataset.stationGroundAudit),railPierSupport:JSON.parse(host.dataset.railPierSupport),railTopTriangles:built.railTriangleCount,roadTriangles:roadSupport.triangles,coveragePending:['individual landmarks and station foundations','all bridge piers and port structures','actual rendered terrain triangulation and all moving NPCs']});
 const riverMouths=[];/* V5.96 hourly: OSM river mouths at the open sea (filled below, read by the beach strip) */
 {const bare=(x,z)=>Math.max(terrain.heightAt(x,z),southLand.heightAt(x,z),fillBed(x,z),candidate?candidate.heightAt(x,z):0),groundAt=(x,z)=>{const h=heightAt(x,z),d=Math.max(bridgeRise(x,z),bayLand.deckY(x,z),waterfront.bridgeY(x,z));return d>0&&d>=h-1e-6?bare(x,z):h;};/* rendered ground, bridge decks removed */
 /* V5.96 hourly: 林邊溪 / 來社溪 already have a dedicated channel mesh; the OSM ribbon ran beside it as a second, offset river */const dedicatedChannel=[linbianWaterModel,laisheModel].map(m=>{const r=m.route.filter(p=>p.w>0);const xs=r.map(p=>p.x),zs=r.map(p=>p.z),pad=Math.max(...r.map(p=>p.w*(p.tail??1)));return {r,b:[Math.min(...xs)-pad,Math.min(...zs)-pad,Math.max(...xs)+pad,Math.max(...zs)+pad]};}),coveredByDedicated=w=>w.points.every(q=>{const [x,z]=geo(...q);return dedicatedChannel.some(({r})=>r.some(p=>Math.hypot(p.x-x,p.z-z)<Math.max(.5,p.w*(p.tail??1)*2.6)));}),inDedicatedChannel=(x,z)=>dedicatedChannel.some(({r,b})=>x>=b[0]&&z>=b[1]&&x<=b[2]&&z<=b[3]&&r.some(p=>{const w=p.w*(p.tail??1)*.95;return Math.abs(p.x-x)<w&&Math.abs(p.z-z)<w&&Math.hypot(p.x-x,p.z-z)<w;}));
 const riverSeaZ=geo(120.42,GAOPING_ESTUARY[0])[1]-1;/* V5.96 hourly: open sea for river mouths (not lagoon, harbour, Gaoping, or the inland county edge) */const gradeRoads=[];for(const r of roads){let run=[];for(const p of r.points){if(bridgeRise(...p)<.03)run.push(p);else{if(run.length>1)gradeRoads.push({name:r.name,points:run,half:.075});run=[];}}if(run.length>1)gradeRoads.push({name:r.name,points:run,half:.075});}/* V5.96: at-grade parts of the main road ribbons also get river crossings *//* V5.96 hourly (:21 U43): at-grade railway also crosses rivers on a small bridge (water dips under the track, low deck edge) instead of being cut by the water */const gradeRails=[];{let run=[];rail.points.forEach((q,i)=>{const d=rail.prefix[i];if(d<=combined.surfaceEnd&&heightOnTrack(d)<.03)run.push(q);else{if(run.length>1)gradeRails.push({name:'鐵路',points:run,half:.05,deck:.02});run=[];}});if(run.length>1)gradeRails.push({name:'鐵路',points:run,half:.05,deck:.02});}host.dataset.riverContinuity=JSON.stringify(mountRivers(sc,{geo,groundAt,gap:(x,z)=>landAt(x,z)==='isle',roads:[...drawnSourceRoads,...gradeRoads,...gradeRails],lake:inlandLakeWater(inlandLakes),omitWay:coveredByDedicated,mouths:riverMouths,noMouth:w=>w.name==='港口溪'/* has its own estuary mesh */,sea:(x,z)=>!landAt(x,z)&&z>riverSeaZ&&!(creekView.mouth&&Math.hypot(x-creekView.mouth[0],z-creekView.mouth[1])<1)&&Math.hypot(x-mouth596.edge.q[0],z-mouth596.edge.q[1])>1&&/* 南勢湖溪 and 枋山溪 have their own mouth art */heightAt(x,z)<.01&&!gaoping.inWater(x,z)&&!waterfront.water(x,z)&&!bayLand.water(x,z)&&!harbor.water(x,z),skip:(x,z)=>!landAt(x,z)&&[[.4,0],[-.4,0],[0,.4],[0,-.4]].filter(([a,b])=>!landAt(x+a,z+b)).length>=3&&[[2,0],[-2,0],[0,2],[0,-2],[1.41,1.41],[-1.41,1.41],[1.41,-1.41],[-1.41,-1.41]].filter(([a,b])=>!landAt(x+a,z+b)).length>=3,/* small mask holes inland, and river channels cut out of the land mask, no longer cut a river (V5.96 river pass 3: open water must also lie within 2 units) */inWater:(x,z)=>{const wet=(a,b)=>gaoping.inWater(a,b)||waterfront.water(a,b)||bayLand.water(a,b)||harbor.water(a,b);if(donggangMid.sample(x,z,.28)||wet(x,z)||inDedicatedChannel(x,z))return true;for(const [dx,dz] of [[.25,0],[-.25,0],[0,.25],[0,-.25]])if(wet(x+dx,z+dz))return true;return false;},wetCore:(x,z)=>Boolean(donggangMid.sample(x,z))||inDedicatedChannel(x,z)||gaoping.inWater(x,z)||waterfront.water(x,z)||bayLand.water(x,z)||harbor.water(x,z)}));}
 // V5.96 hourly: the Gaoping channel between its digitized banks is river, not open sea.
 const gaopingRiverRing=[...GAOPING_REGION_BANKS[0],...GAOPING_REGION_BANKS[1].slice().reverse()].map(p=>geo(...p)),insideRing=(ring,x,z)=>{let o=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const [xi,zi]=ring[i],[xj,zj]=ring[j];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)o=!o;}return o;};
 // Drawn channel is wider than the digitized banks; above the estuary blend a bank within 1.6 also counts.
 const gaopingSeaZ=geo(120.42,GAOPING_ESTUARY[0])[1],gaopingBanks=GAOPING_REGION_BANKS.map(b=>b.map(p=>geo(...p))),nearBank=(x,z)=>gaopingBanks.some(b=>b.some((p,k)=>{if(!k)return false;const a=b[k-1],dx=p[0]-a[0],dz=p[1]-a[1],l=dx*dx+dz*dz,t=l>0?Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/l)):0;return Math.hypot(a[0]+dx*t-x,a[1]+dz*t-z)<1.6;}));
 host.dataset.beachContinuity=JSON.stringify(mountBeaches(sc,COUNTY_SHORES.map(r=>r===COUNTY_SHORES[0]?fillShoreNotches(mainlandShore.map(p=>mapToWorld(...p))).points/* V5.96 :51 (U56): beaches follow the notch-filled coast, not the old stair line inland of it */:r.map(p=>mapToWorld(...p))),{heightAt,landAt,avoid:(x,z)=>gaoping.inWater(x,z)||Math.hypot(x-harbor.center[0],z-harbor.center[1])<2.4||!!creekView.mouth&&Math.hypot(x-creekView.mouth[0],z-creekView.mouth[1])<.36/* V5.96 hourly: open the beach where 南勢湖溪 reaches the sea */||Math.hypot(x-mouth596.edge.q[0],z-mouth596.edge.q[1])<.42/* V5.96 hourly: open the beach where 枋山溪 reaches the sea */||riverMouths.some(m=>Math.hypot(x-m[0],z-m[1])<.4)/* V5.96 hourly: open the beach where an OSM river reaches the sea */||insideRing(linbianMouthClip.rim,x,z)/* V5.96 :21 (U70): open the beach across the 林邊溪 mouth */,riverWater:(x,z)=>gaoping.inWater(x,z)||insideRing(gaopingRiverRing,x,z)||z<gaopingSeaZ&&nearBank(x,z)||z<gaopingSeaZ-1}));/* V5.96 hourly: north of the estuary the county edge is the Gaoping river / Kaohsiung boundary, never a sea coast */
 {
  // V5.96 boundary bridges: 高屏溪 crossings cut at the county line (mid-river
  // or at the bank) are carried on to the far bank and ramped down (art only).
  const ends=[],ray=new T.Raycaster();ray.camera=cam;
  const deckY=(x,z,obj)=>{if(!obj)return null;ray.set(new T.Vector3(x,8,z),new T.Vector3(0,-1,0));const h=ray.intersectObject(obj,true)[0];return h?h.point.y:null;};
  const t1=roads.find(r=>r.name==='台1線｜平原南下');
  if(t1&&gaoping.inWater(...t1.points[0]))ends.push({name:'台1線 高屏溪橋（縣界外延伸）',start:t1.points[0],dir:[t1.points[0][0]-t1.points[1][0],t1.points[0][1]-t1.points[1][1]],y0:bridgeRise(...t1.points[0])+.027,width:.086,countySurface:true});/* V5.96 hourly :01 (U42): same width, levels and colours as the county 台1 ribbon it continues */
  const t22=referencePaths.find(r=>r.name==='台22線');
  if(t22)for(const atEnd of [false,true]){const L=atEnd?t22.points:t22.points.slice().reverse(),e=L.at(-1);if(!gaoping.inWater(...e))continue;let k=L.length-1;while(k>0&&gaoping.inWater(...L[k]))k--;const b=L[k],q=L[Math.max(0,k-1)];ends.push({name:'台22線 高屏溪橋（縣界外延伸）',start:b,dir:[b[0]-q[0],b[1]-q[1]],y0:Math.max(0,heightAt(...b))+.06,width:t22.drawHalfWidth??t22.halfWidth??.07,lowDeck:true,ramp:.9});}
  let xwy=null;sc.traverse(o=>{if(!xwy&&o.name&&o.name.startsWith('國3、國10、台88及匝道'))xwy=o;});sc.updateMatrixWorld(true);
  for(const w of expresswayPaths)if(w.route==='t88')for(const atEnd of [false,true]){const e=atEnd?w.points.at(-1):w.points[0],q=atEnd?w.points.at(-2):w.points[1];if(!(e[0]<-42.5&&Math.abs(e[1]+73.8)<1.5))continue;const y=deckY(e[0]-(e[0]-q[0])*.02,e[1]-(e[1]-q[1])*.02,xwy);if(y!=null&&y>.2)ends.push({name:'台88 高屏溪橋（縣界外延伸）',start:e,dir:[e[0]-q[0],e[1]-q[1]],y0:y,width:w.drawHalfWidth??.07,ramp:2.6});}
  /* V5.96 hourly :01 (U57): 國3 and 國10 高屏溪橋 decks crossed the river and stopped in the air above the grey Kaohsiung side; carry them on and ramp them down like 台88 (art only) */
  for(const w of expresswayPaths)if(w.route==='n3'||w.route==='n10')for(const atEnd of [false,true]){const P=atEnd?w.points.slice().reverse():w.points,e=P[0];if(!(e[0]<-36&&e[1]<-130)||landAt(...e)||gaoping.inWater(...e))continue;let k=1;while(k<P.length-1&&Math.hypot(P[k][0]-e[0],P[k][1]-e[1])<.5)k++;const q=P[k],y=deckY(e[0]-(e[0]-q[0])*.02,e[1]-(e[1]-q[1])*.02,xwy);if(y!=null&&y>.2)ends.push({name:(w.route==='n3'?'國3':'國10')+' 高屏溪橋（縣界外延伸）',start:e,dir:[e[0]-q[0],e[1]-q[1]],y0:y,width:w.drawHalfWidth??.07,ramp:2.6});}
  const ground=(x,z)=>{const h=heightAt(x,z);return landAt(x,z)||h>.001?h:-.16;};
  host.dataset.boundaryBridges=JSON.stringify(addBoundaryBridges(sc,ends,{wet:(x,z)=>gaoping.inWater(x,z),ground,water:(x,z)=>gaoping.surface?gaoping.surface(z):0}));
 }
 {/* V5.96 manual (phone close-ups): name boards and place labels kept their
 map-scale size when the camera came within a few units, so in the 景點 close
 views they covered the bridge, station or building being shown. Each label
 now shrinks to as little as a third of its size close up (unchanged beyond
 ~10 units). A size set later by other code becomes the new base size. */
 const at=new T.Vector3(),plain=T.Object3D.prototype.onBeforeRender;let shrinking=0;
 sc.traverse(o=>{if(!o.isSprite||o.onBeforeRender!==plain||!o.material?.map)return;let bx=o.scale.x,by=o.scale.y,lx=bx,ly=by;shrinking++;
  o.onBeforeRender=(r,s,camera)=>{if(o.scale.x!==lx||o.scale.y!==ly){bx=o.scale.x;by=o.scale.y;}o.getWorldPosition(at);const k=Math.max(.34,Math.min(1,(camera.position.distanceTo(at)-.8)/9.5));if(Math.abs(o.scale.x-bx*k)>bx*.003){o.scale.set(bx*k,by*k,o.scale.z);o.updateMatrixWorld(true);}lx=o.scale.x;ly=o.scale.y;};});
 host.dataset.closeLabelShrink=String(shrinking);}
host.dataset.staticRenderReceipt=JSON.stringify(staticRender.finish());
 const coastalDisplay=mountCoastalDisplayDatum(sc,{sunDirection:countyAirSunDirection});host.dataset.coastalDisplayDatum=JSON.stringify(coastalDisplay);
 host.dataset.instanceCullReceipt=JSON.stringify(instanceCull.receipt);
 if(perfParams.get('perfProfile')==='1')window.__countyInstanceCullAudit=options=>instanceCull.audit(options);
 // Mount optional QA only after the display-datum shader pass. Use the same
 // CPU ground/water mask and exact known offshore reference, never highest-hit
 // GPU displacement or a second projection.
 const qaRoot=$('#county-qa-panel');
 fetch(new URL('./audit-pins-v540.json?v=v540',import.meta.url)).then(r=>{if(!r.ok)throw Error('audit pins unavailable');return r.json();}).then(data=>{
  if(data.audit_pins.length!==data.total_issues||new Set(data.audit_pins.map(p=>p.id)).size!==data.total_issues)throw Error('invalid audit pins');
  const project=p=>p.id==='O-02'?gaoping.confluenceFocus:p.id==='C-05'?geo(...OFFSHORE_FOCUS):geo(p.lng,p.lat);
  const canFocus=()=>!siteOpen&&!ride&&!bikeRide;
  const focus=p=>{if(!canFocus())return false;tapStop();modelPeek(project(p),p.id+' '+p.title,p.cameraScale);$('#play-tools').open=false;return true;};
  let panel;
  const setData=(key,value)=>{if(host.dataset[key]!==value)host.dataset[key]=value;};
  qaPins=new AuditPins3DManager({scene:sc,camera:cam,canvas:r.domElement,pins:data.audit_pins,project,groundY:heightAt,isWater:(x,z)=>!landAt(x,z)||plotWet(x,z),waterY:-.73,displayHeight,
   select:p=>{if(!canFocus())return;panel?.selectPin(p.id);setData('qaPinPick',p.id);setData('qaPinPickCount',String(Number(host.dataset.qaPinPickCount||0)+1));},
   onLayout:(ids,entries)=>{setData('qaVisiblePins',JSON.stringify(ids));const entry=entries.get(host.dataset.qaActive);const c=entry?.rect;setData('qaActiveRect',c?JSON.stringify([Math.round((c.left+c.right)/2),Math.round((c.top+c.bottom)/2)]):'');}
  });
  panel=mountAuditPanel(qaRoot,{storage:sessionStorageBackend,pins:data.audit_pins,build:'v540',focus,canTeleport:canFocus,teleport:()=>teleportBtn.onclick(),
   onStateChange:state=>{qaPins.syncState(state);setData('qaActive',state.activePinId??'');setData('qaCategory',state.category);const entry=qaPins.entries.get(state.activePinId);setData('qaActiveColor',entry?.style.color??'');},
   onVisibilityChange:visible=>{qaPins.setVisible(visible);setData('qaPinsVisible',String(visible));}});
  setData('qaPins',String(qaPins.entries.size));setData('qaPinsVisible','false');const toggle=$('#v547-qa-toggle');if(toggle)toggle.disabled=false;
 }).catch(e=>{qaPins?.dispose();qaPins=null;console.warn('manual QA unavailable',e);qaRoot.hidden=true;});

 const passport=new LandmarkPassport({host,storage:sessionStorageBackend,storageMode:host.dataset.sessionStorageMode,entries:placesV541.entries,visit:e=>{focusV541Place(e);teleportBtn.onclick();},canCapture:()=>!contextLost&&!siteOpen&&host.dataset.previewStatus==='ready'&&!(look&&[detailName,nanwanName].includes(previewPointNames.get(look))),captureSceneFrame:()=>{r.render(sc,cam);return r.domElement;},locationLabel:()=>overview?'全縣鳥瞰':(look?previewPointNames.get(look)||townLabel(look):townLabel(pos))||'屏東幸福島'});
 const selfie=new SelfieFramingController({host,pawn,entries:placesV541.entries,position:()=>pos,heightAt,canEnter:()=>!siteOpen&&!ride&&!bikeRide&&Boolean(landAt(...pos)),prepare:()=>{tapStop();returnToPawn();},passport,limbs:()=>limbs,defaultAnchor:geo(120.7615,22.6265),reduceMotion:()=>reduceMotion.matches});
 // Use the existing land and water masks and WorldCover classification, not GPU raycasts.
 const audioOrigin=geo(120.30,22.90),audioLonStep=geo(121.30,22.90)[0]-audioOrigin[0],audioLatStep=geo(120.30,23.90)[1]-audioOrigin[1];
 const coverAt=(x,z)=>worldcover.sample(120.30+(x-audioOrigin[0])/audioLonStep,22.90+(z-audioOrigin[1])/audioLatStep);
 const waterAt=(x,z)=>{if(bayLand.water(x,z)||harbor.water(x,z)||waterfront.water(x,z))return 1;if(gaoping.inWater(x,z)||donggangMid.sample(x,z))return .28;const cover=coverAt(x,z);if(cover===80)return .8;if(townAt(x,z))return 0;return cover===0&&!landAt(x,z)?.65:0;};
 const oceanAt=(x,z)=>!townAt(x,z)&&!landAt(x,z)&&!gaoping.inWater(x,z)&&!bayLand.water(x,z)?1:0;
 const ecology=mountCountyEcology(sc,{geo,openWater:(x,z)=>oceanAt(x,z)===1&&distanceToRoute([x,z],modelFerry)>.8&&distanceToRoute([x,z],yanpuFerryPoints)>.8,landClear:(x,z)=>landAt(x,z)==='main'&&!plotWet(x,z)&&['T04','T25','T23'].includes(townAt(x,z))&&[10,20,30].includes(coverAt(x,z))&&coverRoadClear([x,z],.12)&&originalArt.footprints.every(f=>Math.hypot(x-f.x,z-f.z)>f.radius+.12),heightAt,displayHeight,camera:cam,mobile:mobileArt});
 host.dataset.ecology=JSON.stringify({mode:'regional-education-not-observation',models:ecology.receipt});
 // A single selector in the existing tools, never a permanent map overlay.
 const ecoSelect=document.createElement('select');ecoSelect.id='county-ecology-select';ecoSelect.setAttribute('aria-label','區域生態教育縮景');ecoSelect.style.maxWidth='100%';const ecoBlank=document.createElement('option');ecoBlank.value='';ecoBlank.textContent='生態教育縮景（示意）';ecoSelect.append(ecoBlank);
 const ecoLink=document.createElement('a');ecoLink.hidden=true;ecoLink.target='_blank';ecoLink.rel='noopener noreferrer';ecoLink.textContent='生態資料來源';
 for(const e of ecology.entries){const o=document.createElement('option');o.value=e.id;o.textContent=e.source.name+'｜區域示意';ecoSelect.append(o);}
 ecoSelect.onchange=()=>{const e=ecology.entries.find(x=>x.id===ecoSelect.value);if(!e){ecoLink.hidden=true;return;}const focus=ecology.focus(e.id);if(!focus)return;ecoLink.href=e.source.url;ecoLink.title=e.source.note;ecoLink.hidden=false;tapStop();modelPeek(e.point,e.source.name+'｜生態教育示意（非登陸點）',.85,{...focus,name:e.source.name+'｜區域教育示意',description:e.source.note,source:e.source.url,placed:false});$('#play-tools').open=false;host.focus({preventScroll:true});};
 $('#play-tools .tool-panel').append(ecoSelect,ecoLink);
 let perfTick=0;
 const audioToggle=$('#chk-layer-ambient-audio'),audioVolume=$('#ambient-volume'),audioOutput=$('#ambient-volume-value'),audioStatus=$('#ambient-audio-status');
 const audioLabels={playing:'環境音效播放中',muted:'環境音效已關閉',paused:'離開縣圖或背景頁面，暫停音效',waiting:'首次點擊或按鍵後啟用音效',unsupported:'瀏覽器不支援 Web Audio',error:'音效初始化失敗，仍可使用地圖'};
 const ambientAudio=new PingtungAmbientAudio({storage:sessionStorageBackend,camera:cam,groundAt:heightAt,waterAt,oceanAt,coverAt,waterLevel:-.73,onStatus:state=>{host.dataset.ambientAudio=state;if(audioStatus)audioStatus.textContent=audioLabels[state];if(state==='unsupported'||state==='error'){if(audioToggle)audioToggle.disabled=true;if(audioVolume)audioVolume.disabled=true;}}});
 if(audioToggle){audioToggle.checked=ambientAudio.enabled;audioToggle.addEventListener('change',()=>ambientAudio.setEnabled(audioToggle.checked,{gesture:true}));}
 if(audioVolume){audioVolume.value=String(Math.round(ambientAudio.volume*100));if(audioOutput)audioOutput.textContent=audioVolume.value+'%';audioVolume.addEventListener('input',()=>{ambientAudio.setVolume(Number(audioVolume.value)/100);if(audioOutput)audioOutput.textContent=audioVolume.value+'%';});}
 const corridors=mountCountyCorridors({scene:sc,host,geo,heightAt,landAt,displayHeight,references:hengchunReferences});
 // V5.96 continuity: 台26 has no source geometry between 港口 and 港仔, which the
 // county roads 200/200甲 connect. Draw an illustrative terrain-draped road on a
 // smooth curve through the existing approximate anchors (not a surveyed line).
 {
  const paths=countyCorridorAnchors(hengchunReferences).map(route=>{
   const curve=new T.CatmullRomCurve3(route.points.map(p=>{const [x,z]=geo(...p);return new T.Vector3(x,0,z);}),false,'centripetal');
   const n=Math.max(8,Math.ceil(curve.getLength()/.18));
   const pts=curve.getSpacedPoints(n).map(v=>[v.x,v.z]);
   // V5.96 hourly (U77): the smooth curve ran straight through the 滿州鄉公所
   // source footprint (the building stood in the road). Where the drawn road
   // passes a placed source building, bend it sideways with a smooth falloff so
   // the road edge clears the walls. Illustrative road only; anchors unchanged.
   for(const fp of harborSource.footprints){
    const R=fp.radius+.055+.04,c=fp.point;let k0=-1,dm=Infinity;
    pts.forEach((p,k)=>{const d=Math.hypot(p[0]-c[0],p[1]-c[1]);if(d<dm){dm=d;k0=k;}});
    if(!(dm<R)||k0<1||k0>pts.length-2)continue;
    const a=pts[k0-1],b=pts[k0+1],tl=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/tl,nz=(b[0]-a[0])/tl,sd=(pts[k0][0]-c[0])*nx+(pts[k0][1]-c[1])*nz,sg=sd<0?-1:1,need=R-Math.abs(sd),span=1.1;
    if(!(need>0))continue;
    let acc=0;const along=pts.map((p,k)=>k?(acc+=Math.hypot(p[0]-pts[k-1][0],p[1]-pts[k-1][1])):0);
    pts.forEach((p,k)=>{const t=Math.abs(along[k]-along[k0])/span;if(t>=1)return;const w=.5+.5*Math.cos(Math.PI*t);p[0]+=nx*sg*need*w;p[1]+=nz*sg*need*w;});
   }
   // V5.96 manual: an end that stops in a field near 恆春古城南門 is joined to
   // the nearest drawn road within 2.5 units by a smooth short link.
   const others=[...roads,...referencePaths,...hengchunSurfaces,...localStreets];
   const tie=(p,q)=>{let best=null;for(const w of others){const l=w.points;for(let k=1;k<l.length;k++){const a=l[k-1],b=l[k],dx=b[0]-a[0],dz=b[1]-a[1],L=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/L)),c=[a[0]+dx*t,a[1]+dz*t],d=Math.hypot(c[0]-p[0],c[1]-p[1]);if(!best||d<best.d)best={d,c};}}if(!best||best.d<.06||best.d>2.5)return [];const u=[p[0]-q[0],p[1]-q[1]],ul=Math.hypot(...u)||1,ctrl=[p[0]+u[0]/ul*best.d*.4,p[1]+u[1]/ul*best.d*.4],m=Math.max(3,Math.ceil(best.d/.12)),out=[];for(let k=1;k<=m;k++){const t=k/m,a=(1-t)*(1-t),b=2*(1-t)*t,c=t*t;out.push([a*p[0]+b*ctrl[0]+c*best.c[0],a*p[1]+b*ctrl[1]+c*best.c[1]]);}return out;};
   const head=tie(pts[0],pts[1]).reverse(),tail=tie(pts.at(-1),pts.at(-2));
   return {name:'縣道'+route.code+'（示意路面）',halfWidth:.055,points:[...head,...pts,...tail]};
  });
  const stats=mountSourceRoads(sc,paths,{heightAt,clear:(x,z)=>landAt(x,z)==='main',maxGrade:.9,maxCrossSlope:1.4,refineClearance:2,color:'#6d6f6b',edgeColor:'#d6cdb0',meshName:'縣道200與200甲（示意路面，非實測線形）'});
  host.dataset.countyCorridorSurfaces=JSON.stringify(stats.map(({name,sourceLength,shownLength,pendingLength,bridgedGaps})=>({name,sourceLength,shownLength,pendingLength,bridgedGaps})));
 }
 const travel=mountTravelPolish({host,passport,ambientAudio,scene:sc,renderer:r,sun,skyFill,qaRoot,corridors,getLocation:()=>{const e=look&&landmarkFocusByPoint.get(look);if(e)return {...e,preview:true};if(!look&&!overview&&!ride&&lastSight)return {...lastSight,preview:false};return {name:overview?'屏東縣全覽':(look?previewPointNames.get(look)||townLabel(look):townLabel(pos))||'屏東幸福島',preview:Boolean(look||overview),description:ride?'目前正在遊戲渡輪航行。':'可由工具選擇鄉鎮或地標，查看縮景；傳送角色後再進行集章。'};}});
 const devToggle=$('#v547-qa-toggle'),corridorToggle=$('#v547-corridor-toggle'),transportToggle=$('#v548-transport-toggle');
 const diagnosticLayers=[[route24Audit,route24Button],[auditLines,auditButton],[harborAudit,harborAuditButton],[offshoreAudit,null],[bridgeMarker,null]];
 function syncDeveloperLayers(){
  const enabled=developerEnabled();
  for(const [layer,button] of diagnosticLayers){if(button)button.disabled=!enabled;if(!enabled){layer.visible=false;if(button)button.setAttribute('aria-pressed','false');}}
  corridorToggle.disabled=!enabled;transportOverview.setDeveloperEnabled(enabled);
  if(!enabled){corridorToggle.checked=false;corridors.visible=false;host.dataset.countyCorridorsVisible='false';}
  host.dataset.developerMode=String(enabled);
 }
 devToggle.addEventListener('change',syncDeveloperLayers);syncDeveloperLayers();
 const isolatedQA=mountQAIsolation({mode:session.mode,host,governor});
 mountDsmInspector({host,mode:session.mode,geo,heightAt,focus:()=>look??(overview?overviewOrigin:pos)});
 // The remaster starts in the changed landscape, not the unchanged home view.
 // Start at the original player position (Pingtung by default), not a forced review camera.
 returnToPawn();
 function scheduleFrame(){if(!frameId&&!contextLost&&!document.hidden)frameId=requestAnimationFrame(tick);}
 function stopFrame(){if(frameId)cancelAnimationFrame(frameId);frameId=0;governor.reset();}
 r.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();contextLost=true;stopFrame();host.dataset.webglContext='lost';ambientAudio.setScenePaused(true);travel.stopGuide();});
 r.domElement.addEventListener('webglcontextrestored',()=>{contextLost=false;governor.recovered();viewportDirty=true;last=performance.now();perfReportAt=-Infinity;host.dataset.webglContext='restoring';scheduleFrame();});
 document.addEventListener('visibilitychange',()=>{stopFrame();last=performance.now();perfReportAt=-Infinity;if(!document.hidden)scheduleFrame();});
 function tick(ms){frameId=0;if(contextLost||document.hidden)return;
  const dt=Math.max(0,Math.min(.065,(ms-last)/1000));last=ms;
  ambientAudio.setScenePaused(siteOpen);
  if(siteOpen){travel.stopGuide();selfie.exit();tapStop();governor.reset();scheduleFrame();return;}
  if(viewportDirty){viewportDirty=false;size();}
  const startPos=pos;
  clock+=dt;if(!reduceMotion.matches)animateQing?.(clock);const away=browsing();bayEntry.hidden=away||!atBay();taiwuEntry.hidden=away||!atTaiwu();wanluanEntry.hidden=away||!atWanluan();victoryEntry.hidden=away||!atVictory();
  const venue=away?null:nearVenue();hengchunEntry.hidden=!venue;
  if(venue){const label='進入'+venue.name;if(hengchunEntry.textContent!==label)hengchunEntry.textContent=label;}
  const publicRoadNear=!ride&&!bikeRide&&landAt(...pos)==='main'&&Boolean(nearestBicyclePoint(pos,bikeRoads));
  for(const [button,kind,name] of [[cycle,'bicycle','騎腳踏車'],[scooter,'scooter','騎機車']]){
   const active=bikeRide?.mode===kind, text=active?'下車步行':name;
   button.hidden=bikeRide?!active:!publicRoadNear;
   if(button.textContent!==text)button.textContent=text;
   if(button.getAttribute('aria-pressed')!==String(active))button.setAttribute('aria-pressed',String(active));
  }
  const peekName=look&&previewPointNames.get(look);
  if(!ride){
   if(bikeRide&&bikeTarget!==null){
    const before=bikeRide.at,diff=bikeTarget-before;
    if(Math.abs(diff)<.035)tapStop();
    else {
     const speed=bikeRide.mode==='scooter'?38:26;
     bikeRide=advanceCountyBike(bikeRide,Math.sign(diff),Math.min(dt,Math.abs(diff)/speed),onClearGround);pos=bikeRide.point;
     if(Math.abs(before-bikeRide.at)<.001||Math.abs(bikeTarget-bikeRide.at)<.035)tapStop();
    }
   }else if(!bikeRide&&tapTarget){
    const next=advanceTapWalk(pos,tapTarget,dt*14,onClearGround);pos=next.point;
    if(next.done){
     if(next.blocked){tapStop();tapNotice('前面走不過去，可以再點附近的陸地。');}
     else {routePoints.shift();tapTarget=routePoints[0]??null;if(!tapTarget)tapStop();}
    }
   }
   const dock=nearestDock(pos);
   $('#ferry').disabled=Boolean(bikeRide)||!dock;$('#ferry').textContent=dock?'搭船去'+dock.crossing.ports[1-dock.from]:'搭船';
   if(!peekName)txt(clock<tapUntil?tapMessage:bikeRide?(bikeTarget!==null?'沿路騎往標記。':'點所在道路騎向該處；要離開道路請先下車。'):tapTarget?'正走向標記。':dock?'已到'+dock.crossing.ports[dock.from]+'。這是遊戲渡輪；實際班次請查航運公告。':orbitMode?'拖曳旋轉視角，點地仍可步行。':'點地步行、拖曳看地圖、雙指或滾輪縮放。');
  }else{
   const f=Math.min(1,(clock-ride.start)/11),to=1-ride.from,crossing=ride.crossing.route;
   ride.approaching=f>=.82;
   ride.frac=f;
   const leg=to?f:1-f,pt=sampleRoute(crossing,crossing.length*leg);const view=ride.crossing.waterView,boat=view?sampleRoute(crossing,view.start+(view.end-view.start)*leg):pt;pos=[boat.x,boat.z];ship.position.set(boat.x,reduceMotion.matches?0:Math.sin(clock*3.8)*.025,boat.z);ship.rotation.y=boat.heading+(to?0:Math.PI);$('#ferry').disabled=true;txt(ride.approaching?'即將抵達 '+ride.crossing.ports[to]+'（遊戲渡輪）':'遊戲渡輪航行中…');
   if(f===1){pos=[...ride.crossing.anchors[to]];ride=null;}
  }
  const harborApproach=ride?.approaching?ride.crossing.key+':'+(1-ride.from):'';
  if(host.dataset.harborApproach!==harborApproach){
   for(const h of harborSigns){
    const selected=harborApproach===h.key+':'+h.idx;
    const scale=selected?1.28:1;
    h.sign.scale.set(h.baseX*scale,h.baseY*scale,1);
    h.sign.material.opacity=!harborApproach||selected?1:.55;
   }
   host.dataset.harborApproach=harborApproach;
  }
  const previewMode=peekName?'named':away?'browse':'';
  if(host.dataset.cameraPreview!==previewMode){host.dataset.cameraPreview=previewMode;peekBack.hidden=!previewMode;}
  const activeLandmark=look&&landmarkFocusByPoint.get(look);const activeId=activeLandmark?.id??'';
   if(v541Select.value!==activeId)v541Select.value=activeId;
   host.dataset.landmarkFocusId=activeId;
   syncTeleportControl();
  if(peekName)txt(clock<tapUntil?tapMessage:peekName===detailName?'台1線靠海，南迴鐵路靠山；兩座跨溪橋分開。拖曳旋轉，人物仍在原處。':peekName===nanwanName?'沿真實岸線縮景，台26在沙灘後方。拖曳可看不同角度，人物仍在原處。':'鏡頭預覽，人物仍在原處。');
  else if(away&&!ride&&clock>=tapUntil)txt('正在查看地圖；人物仍在'+(townLabel(pos)||'原處')+'。可按「回到人物」。');
  host.dataset.tapWalk=tapTarget?'moving':'ready';host.dataset.cameraZoom=cameraZoom.toFixed(3);showTown(peekName);showSight();if(capeBird){const near=!ride&&Math.hypot(...[pos[0]-birdPos[0],pos[1]-birdPos[1]])<10;capeBird.update(clock,near,reduceMotion.matches);host.dataset.capeBirdNearby=String(near);}host.dataset.playtestPosition=pos.map(x=>x.toFixed(2)).join(',');host.dataset.trip=ride?'ferry':'on-foot';host.dataset.dock=ride?ride.crossing.key:(nearestDock(pos)?.crossing.key??'');ship.visible=Boolean(ride);pawn.visible=!ride;const capeHeight=ride?0:actorBase(...pos);pawn.position.set(pos[0],ride?0:capeHeight,pos[1]);
  const dx=pos[0]-startPos[0],dz=pos[1]-startPos[1],moving=Math.hypot(dx,dz)>.002&&!bikeRide;
  const pawnYaw=bikeRide?bikeRide.heading:moving?Math.atan2(dx,dz):pawn.rotation.y; pawn.rotation.set(0,pawnYaw,0);
  const walking=moving&&!ride&&player.mobility!=='輪椅'&&!bikeRide;
  gaitPhase=walking?advanceGaitPhase(gaitPhase,Math.hypot(dx,dz)):0;
  const gait=countyGaitPose(gaitPhase,{moving:walking,reducedMotion:reduceMotion.matches});
  for(const leg of limbs.legs)leg.rotation.x=0;
  for(const [i,j] of limbs.walkJoints.entries()){j.hip.rotation.x=gait.legs[i].hip;j.knee.rotation.x=gait.legs[i].knee;j.ankle.rotation.x=gait.legs[i].ankle;}
  for(const [i,arm] of limbs.arms.entries())arm.rotation.x=walking&&!reduceMotion.matches?Math.sin(gaitPhase*2*Math.PI+(i+1)*Math.PI)*.25:bikeRide?-.35:0;
bikeMeshes.visible=bikeRide?.mode==='bicycle';scooterMesh.visible=bikeRide?.mode==='scooter';
  human.quaternion.identity(); // reset visual chair tilt; pawn yaw is unchanged
  human.scale.setScalar(bikeRide?.5:.58);host.dataset.avatarScale=String(human.scale.x);
  let contact={status:'excluded',mode:'ferry'};
  if(bikeRide){
   const scooter=bikeRide.mode==='scooter',v=scooter?scooterMesh:bikeMeshes;
   v.position.set(pos[0],capeHeight,pos[1]);v.rotation.set(0,bikeRide.heading,0);
   contact=settleContact(v,scooter?scooterContacts:bikeContacts,walkSupport,true,{pitch:true});
   const seat=new T.Vector3(0,scooter?.34:.51,0).applyQuaternion(v.quaternion).add(v.position);
   pawn.position.copy(seat);pawn.quaternion.copy(v.quaternion);
  }else if(!ride){contact=settleContact(pawn,limbs.contacts,walkSupport,player.mobility==='輪椅',{chairPose:human});}
  const contactFrame={...contact,mode:ride?'ferry':bikeRide?.mode??(player.mobility==='輪椅'?'wheelchair':'walk')};
  if(contactFrame.mode==='walk')contactFrame.gait=gaitContactReceipt(gait,contact);
  host.dataset.groundContact=JSON.stringify(contactFrame);
  // Receipt is recorded only after the county render succeeds below.
  host.dataset.travelMode=bikeRide?.mode??'walk';host.dataset.walkHeight=String(capeHeight.toFixed(3));
  const trainFrame=driveOriginalTrain(clock);
  transportOverview.update(overview,trainFrame?.visible?sampleRoute(rail,Math.min(trainFrame.front,portalAt)):null,trainFrame?.frontY);
  const developerLayers=JSON.stringify({enabled:developerEnabled(),transport:host.dataset.transportOverviewVisible==='true',corridors:corridors.visible,roadReference:route24Audit.visible,railReference:auditLines.visible,portBoundary:harborAudit.visible,offshoreBoundary:offshoreAudit.visible,bridgeMarker:bridgeMarker.visible,pins:host.dataset.qaPinsVisible==='true'});if(host.dataset.developerLayers!==developerLayers)host.dataset.developerLayers=developerLayers;
  const near=cameraNear(overview);if(cam.near!==near){cam.near=near;cam.updateProjectionMatrix();}
  if(trainFrame){
   const here=trainFrame.front>=linbian.riverStart&&trainFrame.front<=linbian.riverEnd;
   host.dataset.linbianTrainCrossing=String(here);
   if(here){host.dataset.linbianObservedTrainHeight=trainFrame.frontY.toFixed(3);}
   host.dataset.railTrainContact=JSON.stringify(trainFrame.wheelContact);if(!host.dataset.trainBodyBatching)host.dataset.trainBodyBatching=JSON.stringify(trainFrame.staticBodyBatching);host.dataset.v541TrainStation=trainFrame.station??'';host.dataset.v541TrainNext=trainFrame.next??'';
  }
  const cameraMode=overview?'overview':look?'town':'follow';
  if(host.dataset.cameraMode!==cameraMode){host.dataset.cameraMode=cameraMode;$('#overview').setAttribute('aria-pressed',String(overview));}
  const arrivalSign=ride&&ride.frac>.62&&!look&&!overview?harborSigns.find(x=>x.key===ride.crossing.key&&x.idx===1-ride.from):null;
  const framing=arrivalSign?T.MathUtils.smoothstep(ride.frac,.62,.82):0;
  const smallView=r.domElement.clientWidth<540;
  const nudge=framing*(smallView?.50:.32);
  const arrivalFocus=arrivalSign?pos.map((x,i)=>T.MathUtils.lerp(x,arrivalSign.spot[i],nudge)):pos;
  const framedZoom=cameraZoom*(1+framing*(smallView?.82:.08));
  const p=look??(overview?overviewOrigin:arrivalFocus),harborView=peekName==='枋寮漁港',slopeView=peekName==='加祿至內獅山坡',westView=peekName==='枋寮以南礫岸',coastView=peekName===QINGZHOU_MAIN.name||westView||peekName==='南灣主圖砂岸',portalView=peekName==='枋山站以東｜南迴線入山'&&fangshanPortal,stationView=peekName===FANG_LIAO_STATION.name&&fangliao;
  const visitorView=!overview&&peekName==='青洲遊客中心｜來源輪廓・立面示意';
  const pondView=!overview&&peekName==='大鵬灣西北側｜來源養殖池近景';
  const marketView=!overview&&peekName==='東港華僑市場｜來源建築輪廓';const cleanCoast=coastalSceneryMode(peekName,overview);marketLabel.visible=!cleanCoast;marketPin.visible=!cleanCoast;host.dataset.marketCloseView=String(marketView);
  const shownWaterLabels=waterfrontArt.setLabelsVisible(!cleanCoast);
  // These shelters are game markers, not surveyed port buildings. Keep ferry logic intact.
  for(const h of harborSigns){const visible=!(cleanCoast&&h.idx===0);h.marker.visible=visible;h.sign.visible=visible;}
  host.dataset.coastalSceneLabels=JSON.stringify({clean:cleanCoast,waterfront:shownWaterLabels,mainlandFerryMarkers:harborSigns.filter(h=>h.idx===0&&h.marker.visible).length,market:marketLabel.visible});
   const h=(overview?555:visitorView?.85:pondView?1.65:marketView?1.7:harborView?6.8:slopeView?8.8:coastView?5.7:portalView?.72:stationView?1.7:21)*framedZoom,back=(overview?272:visitorView?1.1:pondView?1.25:marketView?1.8:harborView?1.28:slopeView?11:coastView?6.8:portalView?fangshanPortal.approach[1]:stationView?fangliao.n[1]*6.8:16)*framedZoom;host.dataset.cameraFocus=p.map(x=>x.toFixed(2)).join(',');
  const focusHeight=overview?0:portalView?.14:heightAt(...p);
  const xOffset=(overview?38:visitorView?.52:pondView?.95:marketView?.75:harborView?-1.8:slopeView?-19:coastView?-9.2:portalView?fangshanPortal.approach[0]:stationView?fangliao.n[0]*6.8:12)*framedZoom;
  let orientation=applyMapOrbit(xOffset,back,h,viewYaw,viewTilt);
  if(overview){
   const base=applyMapOrbit(38,272,555,viewYaw,viewTilt);
   const fit=overviewFit(overviewPoints,overviewOrigin,base,cam.aspect,cam.fov);
   orientation={x:orientation.x*fit,height:orientation.height*fit,z:orientation.z*fit};
   host.dataset.countyFit=fit.toFixed(4);
  }
  let cameraTarget=[p[0],focusHeight+(marketView?.09:stationView?.28:harborView?-.07:0),p[1]];
   let targetCamera=new T.Vector3(p[0]+orientation.x,orientation.height+focusHeight,p[1]+orientation.z);
   if(peekName===accessTitle&&!overview){
    const o=applyMapOrbit(-.65*cameraZoom,.28*cameraZoom,1.05*cameraZoom,viewYaw,viewTilt);
    cameraTarget=[p[0],heightAt(...p)+.034,p[1]];targetCamera.set(p[0]+o.x,heightAt(...p)+o.height,p[1]+o.z);
   }
   if(peekName===intakeTitle&&!overview){
    const o=applyMapOrbit((smallView?.54:.24)*cameraZoom,(smallView?.24:-.54)*cameraZoom,1.1*cameraZoom,viewYaw,viewTilt);
    cameraTarget=[p[0],.012,p[1]];targetCamera.set(p[0]+o.x,o.height,p[1]+o.z);
   }
   if(peekName===wetlandTitle&&!overview){
    const o=applyMapOrbit(.18*cameraZoom,1.05*cameraZoom,.81*cameraZoom,viewYaw,viewTilt);
    cameraTarget=[p[0],.012,p[1]];targetCamera.set(p[0]+o.x,o.height,p[1]+o.z);
   }
   if(peekName===walkTitle&&!overview){
    const o=applyMapOrbit(-.36*cameraZoom,.39*cameraZoom,.27*cameraZoom,viewYaw,viewTilt);
    cameraTarget=[p[0],.024,p[1]];targetCamera.set(p[0]+o.x,o.height,p[1]+o.z);
   }
   if(peekName===cycleTitle&&!overview){
    const o=applyMapOrbit(-.36*cameraZoom,.46*cameraZoom,.44*cameraZoom,viewYaw,viewTilt);
    cameraTarget=[p[0],.03,p[1]];targetCamera.set(p[0]+o.x,o.height,p[1]+o.z);
   }
   if(peekName===pumpTitle&&!overview){
    const o=applyMapOrbit(-.32*cameraZoom,.37*cameraZoom,.46*cameraZoom,viewYaw,viewTilt);
    cameraTarget=[p[0],pump.base+.007,p[1]];targetCamera.set(p[0]+o.x,o.height+pump.base,p[1]+o.z);
   }
   if(peekName===pavilionTitle&&!overview){
    const o=applyMapOrbit(.38*cameraZoom,.26*cameraZoom,.19*cameraZoom,viewYaw,viewTilt);
    cameraTarget=[p[0],pavilion.base+.012,p[1]];targetCamera.set(p[0]+o.x,o.height+pavilion.base,p[1]+o.z);
   }
   if(peekName===kandingTitle&&!overview){
    const o=applyMapOrbit(.55*cameraZoom,.85*cameraZoom,.68*cameraZoom,viewYaw,viewTilt);
    cameraTarget=[p[0],.035,p[1]];targetCamera.set(p[0]+o.x,o.height,p[1]+o.z);
   }
   const civic=civicViews.find(v=>v.title===peekName);
   if(civic&&!overview){
    // Look away from the elevated railway at Linbian, including portrait views.
    // Use the platform's long axis across the wide viewport, or along
    // the tall viewport, without changing the building or railway.
    const station=stationModels.find(s=>'station-'+s.parts[0].id===civic.id);
    const [nx,nz]=station?.normal??[0,0];
    const o=station
     ?applyMapOrbit((smallView?-nz:nx)*.86*cameraZoom,(smallView?nx:nz)*.86*cameraZoom,.85*cameraZoom,viewYaw,viewTilt)
     :civic.town==='T19'
     ?applyMapOrbit(-.42*cameraZoom,-.8*cameraZoom,.9*cameraZoom,viewYaw,viewTilt)
     :civic.id==='wetland-east'
     ?applyMapOrbit(.08*cameraZoom,.42*cameraZoom,1.05*cameraZoom,viewYaw,viewTilt)
     :civic.id==='pt75-level'
     ?applyMapOrbit(.31*cameraZoom,.75*cameraZoom,Math.min(.218,.54*cameraZoom),viewYaw,viewTilt)
     :applyMapOrbit(.42*cameraZoom,.8*cameraZoom,.8*cameraZoom,viewYaw,viewTilt);
    cameraTarget=[p[0],civic.base+.028,p[1]];targetCamera.set(p[0]+o.x,civic.base+o.height,p[1]+o.z);
   }
   if(peekName===deckTitle&&!overview){
    const o=applyMapOrbit((smallView?.64:-.78)*cameraZoom,(smallView?1.16:.78)*cameraZoom,1.08*cameraZoom,viewYaw,viewTilt);
    cameraTarget=[p[0],.59,p[1]];targetCamera.set(p[0]+o.x,.59+o.height,p[1]+o.z);
   }
   if(peekName===parallelTitle&&!overview){
    const o=applyMapOrbit((smallView?-.94:-.32)*cameraZoom,(smallView?-.32:.94)*cameraZoom,1.48*cameraZoom,viewYaw,viewTilt);
    cameraTarget=[p[0],.035,p[1]];targetCamera.set(p[0]+o.x,o.height,p[1]+o.z);
   }
   if((peekName===ringTitle||bayBridges.some(b=>b.title===peekName))&&!overview){
    const o=applyMapOrbit(-.58*cameraZoom,.66*cameraZoom,1.46*cameraZoom,viewYaw,viewTilt);
    cameraTarget=[p[0],.035,p[1]];targetCamera.set(p[0]+o.x,o.height,p[1]+o.z);
   }
   if(peekName===mouthTitle&&!overview){
    const o=applyMapOrbit(-2.7*cameraZoom,3.7*cameraZoom,3.2*cameraZoom,viewYaw,viewTilt);
    cameraTarget=[p[0],.04,p[1]];targetCamera.set(p[0]+o.x,o.height,p[1]+o.z);
   }
   if(firstBore&&peekName===firstTitle&&!overview){
    const o=applyMapOrbit(-1.74*cameraZoom,-1.31*cameraZoom,.76*cameraZoom,viewYaw,viewTilt);
    cameraTarget=[p[0],firstBore.base+.15,p[1]];
    targetCamera.set(p[0]+o.x,cameraTarget[1]+o.height,p[1]+o.z);
   }
   if(activeLandmark?.bounds&&!overview){
    const fit=fitLandmarkFront(activeLandmark.bounds,{fov:cam.fov,aspect:cam.aspect,yaw:activeLandmark.yaw??0,zoom:cameraZoom});
    cameraTarget=fit.center;const o=applyMapOrbit(fit.x,fit.z,fit.height,viewYaw,viewTilt);
    targetCamera.set(cameraTarget[0]+o.x,cameraTarget[1]+o.height,cameraTarget[2]+o.z);
   }
  const crossing=activeCrossing(peekName,!!look&&!overview);
  if(crossing){
   const d=crossing.span*cameraZoom/Math.min(1,cam.aspect);
   const o=applyMapOrbit(0,.08*d,d,viewYaw,viewTilt);
   cameraTarget=[p[0],crossing.y,p[1]];
   targetCamera.set(p[0]+o.x,crossing.y+o.height,p[1]+o.z);
  }
  const cameraRevision=viewLatch.snapshot().requested;
  if(!selfie.active){if(viewLatch.pending()||performance.now()<cameraJumpUntil)cam.position.copy(targetCamera);else cam.position.lerp(targetCamera,(coastView||stationView||portalView||harborView)?.63:.2);}
  const selfiePose=selfie.pose(dt,moving||Boolean(look)||overview);if(selfiePose){cam.position.lerp(selfiePose.camera,reduceMotion.matches?1:.45);cam.lookAt(selfiePose.aim);}else cam.lookAt(...cameraTarget);
   host.dataset.cameraPosition=cam.position.toArray().map(x=>x.toFixed(2)).join(',');
  const speech=globalThis.speechSynthesis;ambientAudio.setDucking(travel.isSpeaking()||Boolean(speech?.speaking&&!speech.paused));ambientAudio.update(dt,{overview});
  const lightRig=countyLightRig(p,focusHeight,travel.mood,overview);
  if(!lightRig)throw Error('invalid county light rig');
  sun.position.set(...lightRig.position);sun.target.position.set(...lightRig.target);
  countyAirSunDirection.set(...lightRig.direction);
  sc.fog.density=T.MathUtils.lerp(sc.fog.density,lightRig.fogTarget,.09);
  placesV541.update(clock,cam,r.domElement,activeId);
  const ecoVisible=ecology.update(clock,{overview,reduced:reduceMotion.matches,hidden:document.hidden,focusId:activeId});
  host.dataset.ecologyFrame=JSON.stringify(ecology.frame(activeId));
   finish.setSeconds(reduceMotion.matches?0:clock);setPondSeconds(reduceMotion.matches?0:clock);
  const westNear=westShore.center&&Math.hypot(p[0]-westShore.center[0],p[1]-westShore.center[1])<56;
  westShore.update(reduceMotion.matches?1.65:clock,Boolean(overview||westNear),Boolean(westNear&&!overview));
  const eastNear=eastShore.center&&Math.hypot(p[0]-eastShore.center[0],p[1]-eastShore.center[1])<36;
  eastShore.update(reduceMotion.matches?1.25:clock,Boolean(overview||eastNear),Boolean(eastNear&&!overview));
  if(westView||peekName==='佳樂水砂岩海岸')host.dataset.surfFrame=JSON.stringify({west:westShore.frame(),east:eastShore.frame()});
  const creekPreview=peekName===detailName&&neishiDetail;
  host.dataset.neishiDetail=creekPreview?'active':'off';
  const nanwanPreview=peekName===nanwanName&&nanwanDetail;
  host.dataset.nanwanDetail=nanwanPreview?'active':'off';
  if(creekPreview)neishiDetail.render(r,cam.aspect,cameraZoom,mobileArt);
  else if(nanwanPreview)nanwanDetail.render(r,cam.aspect,cameraZoom,mobileArt,reduceMotion.matches?1.8:clock);
  else {staticRender.start(cam);r.render(sc,cam);const layerProfile=staticRender.end();if(perfParams.get('perfProfile')==='1')host.dataset.renderLayerProfile=JSON.stringify(layerProfile);if(contactAuditEnabled){host.dataset.waterRippleMaterial=JSON.stringify(finish.waterRippleReceipt());host.dataset.forestDetailMaterial=JSON.stringify(finish.forestDetailReceipt());}host.dataset.lightingFrame=JSON.stringify({mode:lightRig.mode,mood:host.dataset.lightingMood,target:sun.target.position.toArray(),position:sun.position.toArray(),direction:countyAirSunDirection.toArray(),focus:[...p],fogDensity:sc.fog.density,fogTarget:lightRig.fogTarget,exposure:r.toneMappingExposure,sunPower:sun.intensity,fillPower:skyFill.intensity,artistic:true,rendered:true});if(contactAuditEnabled&&motionAudit){motionAudit.observe(startPos,pos,contactFrame);host.dataset.motionContactAudit=JSON.stringify(motionAudit.snapshot());}}
  if(host.dataset.webglContext==='restoring')host.dataset.webglContext='active';
  const measuredAt=performance.now(),stats=governor.observe(measuredAt,r.info);if(stats&&measuredAt-perfReportAt>=500){perfReportAt=measuredAt;host.dataset.renderPerformance=JSON.stringify({...stats,viewportDpr:r.getPixelRatio(),scene:creekPreview?'neishi-detail':nanwanPreview?'nanwan-detail':'county',context:host.dataset.webglContext});isolatedQA.update(stats);}
  if(++perfTick%60===0)host.dataset.renderBudget=JSON.stringify({drawCalls:r.info.render.calls,triangles:r.info.render.triangles,ecologyVisible:ecoVisible,viewportDpr:r.getPixelRatio(),mode:'sampled-render-budget-not-fps'});
  if(!selfiePose&&!selfie.active&&viewLatch.pending()){const error=cam.position.distanceTo(targetCamera);host.dataset.cameraSettleError=String(error);host.dataset.cameraRendered=String(viewLatch.confirm(cameraRevision,error));}
   passport.update(dt,pos,townAt(...pos),!ride&&!siteOpen&&Boolean(landAt(...pos))&&!plotWet(...pos));selfie.afterRender();
  // Explicit test-only request selects a visible clickable coordinate; never
  // sets pos, tapTarget, speed, a route, or contact result.
  if(contactAuditEnabled&&host.dataset.motionContactRequest&&host.dataset.motionContactRequest!==motionToken&&!viewLatch.pending()&&performance.now()>=cameraJumpUntil&&!overview&&!look&&!ride&&!bikeRide&&!tapTarget&&!selfie.active){
   motionToken=host.dataset.motionContactRequest;motionAudit=createMotionContactAudit(contactFrame.mode);
   const targets=[],box=r.domElement.getBoundingClientRect();cam.updateMatrixWorld(true);
   for(const distance of [4,3,2.5])for(let i=0;i<12&&targets.length<4;i++){
    const theta=i*Math.PI/6,guess=[pos[0]+distance*Math.cos(theta),pos[1]+distance*Math.sin(theta)];
    const y=heightAt(...guess);if(!Number.isFinite(y)||!landAt(...guess))continue;
    const p=new T.Vector3(guess[0],y,guess[1]).project(cam);
    if(![p.x,p.y,p.z].every(Number.isFinite)||Math.abs(p.x)>.75||Math.abs(p.y)>.65||p.z<-1||p.z>1)continue;
    motionProbeRay.setFromCamera({x:p.x,y:p.y},cam);
    if(placesV541.pick(motionProbeRay)||motionProbeRay.intersectObjects(originalArt.landmarks.map(x=>x.target),true).length)continue;
    const ground=tapGroundPoint(motionProbeRay.ray,heightAt);
    if(!ground||Math.hypot(ground[0]-pos[0],ground[1]-pos[1])<2||!landAt(...ground)||!tapWalkRoute(pos,ground,onClearGround))continue;
    const x=box.left+(p.x+1)*box.width/2,yScreen=box.top+(1-p.y)*box.height/2;
    if(document.elementFromPoint(x,yScreen)!==r.domElement)continue;
    targets.push({x,y:yScreen,point:ground});
   }
   host.dataset.motionContactProbe=JSON.stringify({token:motionToken,mode:contactFrame.mode,targets,origin:[...pos],diagnosticOnly:true});
   host.dataset.motionContactAudit=JSON.stringify(motionAudit.snapshot());
  }
  if(host.dataset.previewStatus!=='ready'){host.dataset.previewStatus='ready';host.dispatchEvent(new Event('county-preview-status'));}
  scheduleFrame();
 }
 scheduleFrame();
}catch(e){live.textContent='此裝置暫時無法啟動新版 3D。';host.dataset.previewStatus='unavailable';host.dispatchEvent(new Event('county-preview-status'));console.error(e);}
