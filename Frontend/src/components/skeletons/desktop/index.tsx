import React from 'react';
import { Bone, Repeat } from '../Bone';

/* Skeletons for screens of 1024px and wider, one per kind of page. */

const Row = () => (
  <div className="sk-row">
    <Bone w={42} h={42} r={12} />
    <div className="sk-grow"><Bone w="68%" h={16} /><Bone w="44%" h={12} /><Bone w="34%" h={12} /></div>
    <div className="sk-end"><Bone w={130} h={13} /><Bone w={104} h={11} /></div>
    <Bone w={24} h={24} r={6} />
  </div>
);

const Card = () => (
  <div className="sk-box sk-stack">
    <div className="sk-line"><Bone w={40} h={40} r={12} /><div className="sk-grow"><Bone w="80%" h={12} /><Bone w="50%" h={16} r={6} /></div></div>
    <Bone h={17} /><Bone w="72%" h={17} />
    <Bone w="50%" h={12} /><Bone w="64%" h={12} />
    <div className="sk-line"><Bone w={70} h={22} r={7} /><Bone w={58} h={22} r={7} /></div>
    <Bone h={42} r={11} />
  </div>
);

const Banner = ({ links = 4 }: { links?: number }) => (
  <div className="sk-banner"><Bone w={150} h={14} /><Bone w="46%" h={32} r={10} /><Bone w="52%" /><Bone w="40%" /><div className="sk-line"><Repeat n={links}><Bone w={116} h={40} r={12} /></Repeat></div></div>
);

const Crumbs = () => <div className="sk-line sk-crumbs"><Bone w={16} h={16} /><Bone w={76} h={12} /><Bone w={110} h={12} /></div>;

const Filters = () => <div className="sk-box sk-line"><Bone h={48} r={12} className="sk-grow" /><Bone w={220} h={48} r={12} /><Bone w={300} h={48} r={12} /><Bone w={98} h={48} r={12} /></div>;

export const ListCards = () => <div className="sk-grid sk-4"><Repeat n={8}><Card /></Repeat></div>;
export const ListRows = () => <div><Repeat n={6}><Row /></Repeat></div>;

export const Home = () => (
  <>
    <div className="sk-banner"><Bone w="30%" h={38} r={10} /><div className="sk-line"><Bone w={230} h={50} r={12} /><Bone w={170} h={50} r={12} /><Bone w={170} h={50} r={12} /><Bone w={140} h={50} r={12} /></div><Bone w="34%" /></div>
    <Bone h={32} r={12} />
    <div className="sk-split">
      <div className="sk-box sk-stack"><Bone w={170} h={22} /><div className="sk-line"><Repeat n={5}><Bone w={84} h={16} /></Repeat></div><div className="sk-line"><Repeat n={5}><Bone w={96} h={36} r={99} /></Repeat></div><ListRows /></div>
      <div className="sk-stack sk-gap">
        <div className="sk-box sk-stack"><Bone w={180} h={20} /><div className="sk-grid sk-4"><Repeat n={4}><Bone h={104} r={14} /></Repeat></div></div>
        <Bone h={76} r={16} />
        <div className="sk-box sk-stack"><Bone w={200} h={20} /><div className="sk-grid sk-2"><Repeat n={8}><Bone h={62} r={14} /></Repeat></div></div>
      </div>
    </div>
  </>
);

export const JobList = () => <><Crumbs /><Banner /><Filters /><Bone w={230} h={20} /><ListCards /></>;

export const Job = () => (
  <>
    <Crumbs />
    <div className="sk-box sk-pad sk-stack">
      <div className="sk-line"><Bone w={130} h={26} r={99} /><Bone w={104} h={26} r={99} /><Bone w={60} h={26} r={99} /></div>
      <Bone w={190} /><Bone w="70%" h={34} r={10} /><Bone w="58%" /><Bone w="44%" />
      <div className="sk-line"><div className="sk-grow"><Bone h={12} /><Bone h={10} r={99} /></div><Bone w={200} h={46} r={12} /><Bone w={146} h={46} r={12} /></div>
    </div>
    <div className="sk-split sk-aside">
      <div className="sk-box sk-pad sk-stack"><Bone h={96} r={16} /><Bone w={180} h={24} /><div className="sk-grid sk-2"><Repeat n={8}><Bone h={64} r={12} /></Repeat></div><Repeat n={5}><Bone /></Repeat></div>
      <div className="sk-stack sk-gap"><div className="sk-box sk-stack"><Bone w={110} h={12} /><Bone w={130} h={22} /><Bone h={44} r={12} /><Bone h={44} r={12} /></div><div className="sk-box sk-stack"><Repeat n={9}><Bone w="76%" h={13} /></Repeat></div></div>
    </div>
  </>
);

export const Directory = () => <><Crumbs /><Banner links={0} /><div className="sk-grid sk-4"><Repeat n={12}><div className="sk-box sk-stack"><div className="sk-line sk-apart"><Bone w={48} h={48} r={13} /><Bone w={96} h={22} r={99} /></div><Bone w="60%" h={18} /><Bone w="44%" h={12} /><Bone w="54%" h={13} /></div></Repeat></div></>;

export const ExamList = () => <><Crumbs /><Banner /><Bone w={150} h={20} /><div className="sk-box"><Repeat n={7}><div className="sk-row"><div className="sk-grow"><Bone w="54%" h={16} /><Bone w="70%" h={12} /></div><Bone w={76} h={42} r={12} /><Bone w={130} h={42} r={12} /></div></Repeat></div></>;

export const Search = () => <><Crumbs /><div className="sk-box sk-pad sk-stack"><Bone h={46} r={12} /><Bone w={260} h={26} /><Bone w={190} /></div><Bone w={170} h={18} /><Repeat n={6}><div className="sk-box"><Row /></div></Repeat></>;

export const Text = () => <div className="sk-text"><Crumbs /><div className="sk-box sk-pad sk-stack"><Bone w="48%" h={34} r={10} /><Bone w="80%" /><Repeat n={3}><Bone w={230} h={22} /><Bone /><Bone w="96%" /><Bone w="88%" /><Bone w="60%" /></Repeat></div></div>;
