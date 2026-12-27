import React from "react";
import { Composition } from "remotion";
import { BuddhaPart1, TOTAL } from "./videos/buddha/Buddha";
import { ElianMirror, TOTAL as ELIAN_TOTAL } from "./videos/elian/Elian";
import { Avatar } from "./videos/elian/Avatar";
import { Ep1Short3, TOTAL as E1S3_TOTAL } from "./videos/elian/Ep1Short3";
import { Banner } from "./videos/elian/Banner";
import { ElianLetter2, TOTAL as L2_TOTAL } from "./videos/elian/Letter2";
import { TestKeyboard, TOTAL as TK_TOTAL } from "./videos/elian/TestKeyboard";
import { ElianLetter3, TOTAL as L3_TOTAL } from "./videos/elian/Letter3";
import { MilkShortA, TOTAL as MILK_TOTAL } from "./videos/elian/MilkShort";
import { Episode2, TOTAL as EP2_TOTAL, Ep2Short, shortFrames } from "./videos/elian/Episode2";
import { Episode3, TOTAL as EP3_TOTAL, Ep3Short, shortFrames as ep3ShortFrames } from "./videos/elian/Episode3";
import { SpanishShort, esFrames } from "./videos/elian/SpanishShort";
import { DailyShort, dailyFrames } from "./videos/elian/DailyShort";
export const RemotionRoot: React.FC = () => (
  <>
    {["milk", "dog", "watch", "mother", "third", "mirror"].map((k) => <Composition key={k} id={`Es-${k}`} component={SpanishShort} durationInFrames={esFrames(k)} fps={30} width={1080} height={1920} defaultProps={{ which: k }} />)}
    {["alarm", "keys", "magnets", "dog", "mug", "switch", "list", "router", "umbrella", "candles", "calendar", "switch2", "umbrella2", "candles2", "calendar2"].map((k) => <Composition key={k} id={`Daily-${k}`} component={DailyShort} durationInFrames={dailyFrames(k)} fps={30} width={1080} height={1920} defaultProps={{ which: k }} />)}
    <Composition id="Episode3" component={Episode3} durationInFrames={EP3_TOTAL} fps={30} width={1920} height={1080} />
    {["kinder", "watch", "guess"].map((k) => <Composition key={k} id={`Ep3Short-${k}`} component={Ep3Short} durationInFrames={ep3ShortFrames(k)} fps={30} width={1080} height={1920} defaultProps={{ which: k }} />)}
    <Composition id="Episode2" component={Episode2} durationInFrames={EP2_TOTAL} fps={30} width={1920} height={1080} />
    {["century", "mother", "mirror"].map((k) => <Composition key={k} id={`Ep2Short-${k}`} component={Ep2Short} durationInFrames={shortFrames(k)} fps={30} width={1080} height={1920} defaultProps={{ which: k }} />)}
    <Composition id="Episode2Vertical" component={Episode2} durationInFrames={EP2_TOTAL} fps={30} width={1080} height={1920} defaultProps={{ vertical: true }} />
    <Composition id="BuddhaPart1" component={BuddhaPart1} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="TestKeyboard" component={TestKeyboard} durationInFrames={TK_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="ElianLetter2" component={ElianLetter2} durationInFrames={L2_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="MilkShortA" component={MilkShortA} durationInFrames={MILK_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="ElianLetter3" component={ElianLetter3} durationInFrames={L3_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="Ep1Short3" component={Ep1Short3} durationInFrames={E1S3_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="EsBanner" component={Banner} durationInFrames={1} fps={30} width={2048} height={1152} defaultProps={{ title: "Cartas desde 2140", sub: "EL ARCHIVO DEL FUTURO" }} />
    <Composition id="OurWayBanner" component={Banner} durationInFrames={1} fps={30} width={2048} height={1152} />
    <Composition id="OurWayAvatar" component={Avatar} durationInFrames={1} fps={30} width={800} height={800} />
    <Composition id="ElianMirror" component={ElianMirror} durationInFrames={ELIAN_TOTAL} fps={30} width={1080} height={1920} />
  </>
);
