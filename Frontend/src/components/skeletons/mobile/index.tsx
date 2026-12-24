import React from 'react';
import { Bone, Repeat } from '../Bone';

/* Skeletons for phones and tablets (below 1024px), one per kind of page. */

const Row = () => (
  <div className="sk-row">
    <Bone w={44} h={44} r={13} />
    <div className="sk-grow"><Bone w="92%" h={16} /><Bone w="62%" h={16} /><Bone w="76%" h={12} /><Bone w="50%" h={12} /></div>
    <Bone w={22} h={26} r={5} />
  </div>
);

const Card = () => (
  <div className="sk-box sk-stack">
    <div className="sk-line"><Bone w={46} h={46} r={13} /><div className="sk-grow"><Bone w="76%" h={13} /><Bone w="40%" h={18} r={6} /></div></div>
    <Bone h={18} /><Bone w="66%" h={18} />
    <Bone w="44%" h={13} /><Bone w="56%" h={13} />
    <div className="sk-line"><Bone h={44} r={12} className="sk-grow" /><Bone w={44} h={44} r={12} /></div>
  </div>
);

const Banner = ({ links = 4 }: { links?: number }) => (
  <div className="sk-banner"><Bone w={120} h={13} /><Bone w="88%" h={26} r={9} /><Bone w="62%" h={26} r={9} /><Bone /><Bone w="94%" /><Bone w="58%" />{links > 0 && <div className="sk-grid sk-2"><Repeat n={links}><Bone h={44} r={12} /></Repeat></div>}</div>
);

const Crumbs = () => <div className="sk-line sk-crumbs"><Bone w={16} h={16} /><Bone w={70} h={12} /><Bone w={96} h={12} /></div>;

export const ListCards = () => <div className="sk-grid sk-cards"><Repeat n={4}><Card /></Repeat></div>;
export const ListRows = () => <div><Repeat n={5}><Row /></Repeat></div>;

export const Home = () => (
  <>
    <div className="sk-banner sk-top"><Bone w="66%" h={28} r={9} /><Bone h={48} r={12} /><div className="sk-grid sk-2"><Bone h={48} r={12} /><Bone h={48} r={12} /></div><Bone h={50} r={12} /></div>
    <Bone h={30} r={12} />
    <Bone w={180} h={22} />
    <div className="sk-grid sk-4"><Repeat n={4}><Bone h={118} r={16} /></Repeat></div>
    <Bone w={160} h={22} />
    <div className="sk-line"><Repeat n={4}><Bone w={76} h={15} /></Repeat></div>
    <div className="sk-line"><Bone w={76} h={38} r={99} /><Bone w={112} h={38} r={99} /><Bone w={134} h={38} r={99} /></div>
    <ListRows />
  </>
);

export const JobList = () => <><Crumbs /><Banner links={6} /><Bone h={48} r={12} /><Bone h={48} r={12} /><Bone w={210} h={18} /><ListCards /></>;

export const Job = () => (
  <>
    <Crumbs />
    <div className="sk-box sk-stack">
      <div className="sk-line"><Bone w={126} h={26} r={99} /><Bone w={98} h={26} r={99} /></div>
      <Bone w="60%" /><Bone h={25} r={9} /><Bone w="88%" h={25} r={9} /><Bone w="54%" h={25} r={9} />
      <Repeat n={4}><Bone h={13} /></Repeat><Bone w="50%" h={13} /><Bone h={10} r={99} />
      <div className="sk-line"><Bone w={100} h={40} r={12} /><Bone w={82} h={40} r={12} /></div>
    </div>
    <div className="sk-box sk-stack"><Bone w={130} h={18} /><div className="sk-grid sk-2"><Repeat n={8}><Bone h={44} r={11} /></Repeat></div></div>
  </>
);

export const Directory = () => <><Crumbs /><Banner links={0} /><div className="sk-grid sk-2"><Repeat n={8}><div className="sk-box sk-stack"><Bone w={44} h={44} r={13} /><Bone w="80%" h={16} /><Bone w="60%" h={12} /><Bone w="70%" h={12} /></div></Repeat></div></>;

export const ExamList = () => <><Crumbs /><Banner /><Bone w={140} h={20} /><div className="sk-box"><Repeat n={4}><div className="sk-row"><div className="sk-grow"><Bone h={16} /><Bone w="70%" h={16} /><Bone w="90%" h={12} /><div className="sk-line"><Bone w={80} h={44} r={12} /><Bone w={140} h={44} r={12} /></div></div></div></Repeat></div></>;

export const Search = () => <><Crumbs /><div className="sk-box sk-stack"><Bone h={46} r={12} /><Bone w="60%" h={22} /><Bone w="80%" /></div><Bone w={150} h={18} /><Repeat n={4}><div className="sk-box"><Row /></div></Repeat></>;

export const Text = () => <><Crumbs /><div className="sk-box sk-stack"><Bone w="86%" h={26} r={9} /><Bone w="52%" h={26} r={9} /><Repeat n={3}><Bone /><Bone w="96%" /><Bone w="90%" /><Bone w="58%" /><Bone w="64%" h={20} /></Repeat></div></>;
