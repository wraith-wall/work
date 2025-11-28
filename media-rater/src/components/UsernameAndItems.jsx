function UsernameAndItems({ username, count, type }) {
  return (
    <div className="">
      <p className="">{username}</p>
      <p className="">
        {count} items {type}
      </p>
    </div>
  );
}
export default UsernameAndItems;
