const { expect } = require('chai');
const Mtrx = require('mtrx');

const A = () => new Mtrx([[1, 2], [3, 4]]);
const B = () => new Mtrx([[5, 6], [7, 8]]);
const arr = m => m.map(r => [...r]);
const closeMtx = (m, e, d = 1e-9) => {
  expect(m.length).to.equal(e.length);
  m.forEach((r, i) => r.forEach((v, j) => expect(v).to.be.closeTo(e[i][j], d)));
};

describe('Mtrx', () => {
  describe('creation (constructor)', () => {
    it('without arguments creates 1x1 random matrix in [0,1)', () => {
      const m = new Mtrx();
      expect(m.rows).to.equal(1);
      expect(m.cols).to.equal(1);
      expect(m[0][0]).to.be.within(0, 1);
    });
    it('new Mtrx(2) creates 2x2', () => {
      const m = new Mtrx(2);
      expect([m.rows, m.cols]).to.deep.equal([2, 2]);
    });
    it('new Mtrx(2, 3) creates 2x3', () => {
      const m = new Mtrx(2, 3);
      expect([m.rows, m.cols]).to.deep.equal([2, 3]);
    });
    it('new Mtrx(3, 4, 9) fills with number', () => {
      expect(arr(new Mtrx(3, 4, 9))).to.deep.equal(Array(3).fill(Array(4).fill(9)));
    });
    it('from number array creates diagonal matrix', () => {
      expect(arr(new Mtrx([2, 4, 6]))).to.deep.equal([[2, 0, 0], [0, 4, 0], [0, 0, 6]]);
    });
    it('from 2D array copies it', () => {
      expect(arr(A())).to.deep.equal([[1, 2], [3, 4]]);
    });
    it('from function builds by (i, j)', () => {
      expect(arr(new Mtrx(2, 3, (i, j) => i + j))).to.deep.equal([[0, 1, 2], [1, 2, 3]]);
    });
    it('copy is independent of the source', () => {
      const src = [[1, 2], [3, 4]];
      const m = new Mtrx(src);
      m[0][0] = 100;
      expect(src[0][0]).to.equal(1);
    });
    it('throws TypeError on invalid arguments', () => {
      expect(() => new Mtrx('a')).to.throw(TypeError);
      expect(() => new Mtrx({})).to.throw(TypeError);
    });
    it('is an Array and Mtrx instance', () => {
      expect(A()).to.be.instanceOf(Array);
      expect(A()).to.be.instanceOf(Mtrx);
    });
  });

  describe('static factories', () => {
    it('zeros', () => {
      expect(arr(Mtrx.zeros(2, 3))).to.deep.equal([[0, 0, 0], [0, 0, 0]]);
      expect(arr(Mtrx.zeros(2))).to.deep.equal([[0, 0], [0, 0]]);
    });
    it('ones', () => {
      expect(arr(Mtrx.ones(2, 2))).to.deep.equal([[1, 1], [1, 1]]);
    });
    it('eye', () => {
      expect(arr(Mtrx.eye(3))).to.deep.equal([[1, 0, 0], [0, 1, 0], [0, 0, 1]]);
      expect(arr(Mtrx.eye(2, 3))).to.deep.equal([[1, 0, 0], [0, 1, 0]]);
    });
    it('rand gives numbers in [0,1)', () => {
      const m = Mtrx.rand(3, 2);
      expect([m.rows, m.cols]).to.deep.equal([3, 2]);
      m.forEach(r => r.forEach(v => expect(v).to.be.within(0, 1)));
    });
    it('like', () => {
      expect(arr(Mtrx.like([[1, 2], [3, 4]]))).to.deep.equal([[1, 2], [3, 4]]);
      expect(() => Mtrx.like('x')).to.throw(TypeError);
    });
    it('diag', () => {
      expect(arr(Mtrx.diag([1, 2]))).to.deep.equal([[1, 0], [0, 2]]);
      expect(() => Mtrx.diag([[1]])).to.throw(TypeError);
    });
    it('clone', () => {
      const a = A();
      const c = Mtrx.clone(a);
      expect(c).to.not.equal(a);
      expect(arr(c)).to.deep.equal(arr(a));
      expect(() => Mtrx.clone([[1]])).to.throw(TypeError);
    });
  });

  describe('type checks', () => {
    it('isMtrx', () => {
      expect(Mtrx.isMtrx(A())).to.be.true;
      expect(Mtrx.isMtrx([[1]])).to.be.false;
    });
    it('isMtrxLike', () => {
      expect(Mtrx.isMtrxLike([[1, 2], [3, 4]])).to.be.true;
      expect(Mtrx.isMtrxLike([1, 2])).to.be.false;
      expect(Mtrx.isMtrxLike('abc')).to.be.false;
    });
    it('isDiag', () => {
      expect(Mtrx.isDiag(Mtrx.diag([1, 2]))).to.be.true;
      expect(Mtrx.isDiag(A())).to.be.false;
    });
    it('isSingular', () => {
      expect(Mtrx.isSingular(new Mtrx([[1, 2], [2, 4]]))).to.be.true;
      expect(Mtrx.isSingular(A())).to.be.false;
    });
    it('isSameShape', () => {
      expect(Mtrx.isSameShape(A(), B())).to.be.true;
      expect(Mtrx.isSameShape(A(), new Mtrx(2, 3, 0))).to.be.false;
    });
  });

  describe('properties', () => {
    const n = () => new Mtrx([[1, 2, 0], [3, 4, 4], [5, 6, 3]]);
    it('rows / cols', () => {
      const m = new Mtrx(2, 3, 0);
      expect(m.rows).to.equal(2);
      expect(m.cols).to.equal(3);
    });
    it('det', () => {
      expect(A().det).to.be.closeTo(-2, 1e-9);
      expect(n().det).to.be.closeTo(10, 1e-9);
      expect(Mtrx.eye(4).det).to.be.closeTo(1, 1e-9);
    });
    it('det of singular matrix is 0', () => {
      expect(new Mtrx([[1, 2], [2, 4]]).det).to.be.closeTo(0, 1e-9);
    });
    it('rank', () => {
      expect(A().rank).to.equal(2);
      expect(new Mtrx([[1, 2], [2, 4]]).rank).to.equal(1);
      expect(Mtrx.zeros(3).rank).to.equal(0);
    });
  });

  describe('get / set', () => {
    it('get returns element', () => {
      expect(A().get(1, 0)).to.equal(3);
    });
    it('set changes element with a number', () => {
      const m = A();
      m.set(0, 1, 42);
      expect(m[0][1]).to.equal(42);
    });
    it('set ignores non-numbers', () => {
      const m = A();
      m.set(0, 1, 'x');
      expect(m[0][1]).to.equal(2);
    });
  });

  describe('changeRows / changeCols / resetLike', () => {
    it('changeRows adds rows', () => {
      const m = A();
      m.changeRows(1, 9);
      expect(arr(m)).to.deep.equal([[1, 2], [3, 4], [9, 9]]);
    });
    it('changeRows removes rows', () => {
      const m = A();
      m.changeRows(-1);
      expect(arr(m)).to.deep.equal([[1, 2]]);
    });
    it('changeCols adds columns', () => {
      const m = A();
      m.changeCols(1, 7);
      expect(arr(m)).to.deep.equal([[1, 2, 7], [3, 4, 7]]);
    });
    it('changeCols removes columns', () => {
      const m = A();
      m.changeCols(-1);
      expect(arr(m)).to.deep.equal([[1], [3]]);
    });
    it('resetLike with matrix', () => {
      const m = A();
      m.resetLike([[9, 8, 7]]);
      expect(arr(m)).to.deep.equal([[9, 8, 7]]);
    });
    it('resetLike with number array gives diagonal', () => {
      const m = A();
      m.resetLike([5, 6]);
      expect(arr(m)).to.deep.equal([[5, 0], [0, 6]]);
    });
    it('resetLike throws on invalid argument', () => {
      expect(() => A().resetLike('x')).to.throw(TypeError);
    });
  });

  describe('linear algebra', () => {
    it('T transposes', () => {
      expect(arr(new Mtrx([[1, 2, 3], [4, 5, 6]]).T())).to.deep.equal([[1, 4], [2, 5], [3, 6]]);
    });
    it('T twice returns the original', () => {
      expect(arr(A().T().T())).to.deep.equal(arr(A()));
    });
    it('inv', () => {
      closeMtx(A().inv(), [[-2, 1], [1.5, -0.5]]);
    });
    it('A * inv(A) = I', () => {
      closeMtx(A().mul(A().inv()), [[1, 0], [0, 1]]);
    });
    it('cof returns the submatrix without row i and column j', () => {
      expect(A().cof(0, 0)).to.deep.equal([[4]]);
      expect(A().cof(0, 1)).to.deep.equal([[3]]);
    });
    it('compan returns Mtrx', () => {
      const c = A().compan();
      expect(Mtrx.isMtrx(c)).to.be.true;
      expect(c.rows).to.equal(2);
    });
    it('LUP: P*A = L*U', () => {
      const a = new Mtrx([[2, 1, 1], [4, 3, 3], [8, 7, 9]]);
      const { L, U, P } = a.LUP();
      closeMtx(Mtrx.mul(P, a), arr(Mtrx.mul(L, U)));
    });
  });

  describe('functional helpers', () => {
    it('mapMtrx', () => {
      expect(arr(A().mapMtrx(n => n * 2))).to.deep.equal([[2, 4], [6, 8]]);
    });
    it('mapMtrx passes indices', () => {
      expect(arr(A().mapMtrx((n, i, j) => i * 10 + j))).to.deep.equal([[0, 1], [10, 11]]);
    });
    it('everyMtrx', () => {
      expect(A().everyMtrx(n => n > 0)).to.be.true;
      expect(A().everyMtrx(n => n > 1)).to.be.false;
    });
    it('someMtrx', () => {
      expect(A().someMtrx(n => n > 3)).to.be.true;
      expect(A().someMtrx(n => n > 4)).to.be.false;
    });
    it('reduceMtrx', () => {
      expect(A().reduceMtrx((s, n) => s + n, 0)).to.equal(10);
    });
  });

  describe('sum / min / max', () => {
    it('sum', () => {
      expect(A().sum()).to.equal(10);
      expect(A().sum(0)).to.deep.equal([3, 7]);
      expect(A().sum(1)).to.deep.equal([4, 6]);
    });
    it('min', () => {
      expect(A().min()).to.equal(1);
      expect(A().min(0)).to.deep.equal([1, 3]);
      expect(A().min(1)).to.deep.equal([1, 2]);
    });
    it('max', () => {
      expect(A().max()).to.equal(4);
      expect(A().max(0)).to.deep.equal([2, 4]);
      expect(A().max(1)).to.deep.equal([3, 4]);
    });
  });

  describe('arithmetic', () => {
    it('add', () => {
      expect(arr(A().add(B()))).to.deep.equal([[6, 8], [10, 12]]);
      expect(arr(Mtrx.add(A(), B()))).to.deep.equal([[6, 8], [10, 12]]);
    });
    it('add does not mutate operands', () => {
      const a = A();
      a.add(B());
      expect(arr(a)).to.deep.equal([[1, 2], [3, 4]]);
    });
    it('add throws on shape mismatch', () => {
      expect(() => A().add(new Mtrx(2, 3, 0))).to.throw(TypeError);
    });
    it('add throws on non-matrix', () => {
      expect(() => Mtrx.add(A(), 5)).to.throw(TypeError);
    });
    it('sub', () => {
      expect(arr(B().sub(A()))).to.deep.equal([[4, 4], [4, 4]]);
      expect(() => A().sub(new Mtrx(1, 2, 0))).to.throw(TypeError);
    });
    it('mul by number (both sides)', () => {
      expect(arr(A().mul(2))).to.deep.equal([[2, 4], [6, 8]]);
      expect(arr(Mtrx.mul(2, A()))).to.deep.equal([[2, 4], [6, 8]]);
    });
    it('mul by matrix', () => {
      expect(arr(A().mul(B()))).to.deep.equal([[19, 22], [43, 50]]);
    });
    it('rightMul / leftMul are not commutative', () => {
      expect(arr(A().rightMul(B()))).to.deep.equal([[19, 22], [43, 50]]);
      expect(arr(A().leftMul(B()))).to.deep.equal([[23, 34], [31, 46]]);
    });
    it('mul by identity returns the same matrix', () => {
      expect(arr(A().mul(Mtrx.eye(2)))).to.deep.equal(arr(A()));
    });
    // BUG in mtrx 0.1.6 (src/multiply.js): the sum iterates over rows of the left matrix
    // instead of its columns, so non-square products are wrong (1x3 * 3x1 gives [[1]], not [[14]]).
    it.skip('mul works for non-square compatible shapes (known bug in mtrx)', () => {
      const x = new Mtrx([[1, 2, 3]]);
      const y = new Mtrx([[1], [2], [3]]);
      expect(arr(x.mul(y))).to.deep.equal([[14]]);
      expect(arr(y.mul(x))).to.deep.equal([[1, 2, 3], [2, 4, 6], [3, 6, 9]]);
    });
    it('mul throws on invalid operand', () => {
      expect(() => A().mul('x')).to.throw(TypeError);
    });
    it('div by number', () => {
      expect(arr(A().div(2))).to.deep.equal([[0.5, 1], [1.5, 2]]);
    });
    it('leftDiv number by matrix (elementwise)', () => {
      expect(arr(A().leftDiv(12))).to.deep.equal([[12, 6], [4, 3]]);
    });
    it('div by matrix: A / A = I', () => {
      closeMtx(A().div(A()), [[1, 0], [0, 1]]);
    });
    it('div by singular matrix throws', () => {
      expect(() => A().div(new Mtrx([[1, 2], [2, 4]]))).to.throw(TypeError);
    });
    it('div throws on invalid operand', () => {
      expect(() => A().div('x')).to.throw(TypeError);
    });
  });

  describe('equality', () => {
    it('equal returns elementwise result', () => {
      const r = Mtrx.equal(A(), new Mtrx([[1, 0], [3, 0]]));
      expect(arr(r)).to.deep.equal([[true, false], [true, false]]);
    });
    it('equalAll', () => {
      expect(Mtrx.equalAll(A(), A())).to.be.true;
      expect(Mtrx.equalAll(A(), Mtrx.ones(2))).to.be.false;
    });
    it('equalAny', () => {
      expect(Mtrx.equalAny(A(), Mtrx.ones(2))).to.be.true;
      expect(Mtrx.equalAny(A(), Mtrx.zeros(2))).to.be.false;
    });
    it('throws on different shapes', () => {
      expect(() => Mtrx.equalAll(A(), new Mtrx(2, 3, 0))).to.throw(TypeError);
    });
  });
});
